#!/usr/bin/env python3
"""Offline AQR usability integration check for independently built dist folders.

No HTTP, browser, third-party packages, source mutations or generated site writes.
Static checks are evidence of anchor semantics and markup, not CSS visibility.
"""

import argparse
from collections import Counter, deque
from dataclasses import dataclass
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
from urllib.parse import urljoin, urlsplit
import xml.etree.ElementTree as ET


ORIGIN = 'https://appliedquantitativereasoning.com'
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'}
META_KEYS = {'description', 'robots', 'googlebot', 'twitter:card', 'twitter:title', 'twitter:description', 'twitter:image', 'twitter:image:alt'}
STUDENT_PATHS = {'/course-overview', '/student-guide', '/resources', '/grade-tracker', '/data-detective', '/vocabulary', '/vocabulary/arcade', '/classroom-posters'}
HOME_DIRECT = {'/vocabulary', '/vocabulary/arcade', '/resources'}  # Existing browser test contract.
PROMINENT_CLASS = re.compile(r'(?:^|[-_])(?:button|btn|cta)(?:$|[-_])', re.I)


def normalize_path(path):
    return path.rstrip('/') or '/'


def target_route(source, href):
    if not href or href.startswith('#') or href.startswith('//'):
        return None
    url = urlsplit(urljoin(ORIGIN + source, href))
    if (url.scheme, url.netloc) != ('https', 'appliedquantitativereasoning.com'):
        return None
    return normalize_path(url.path)


@dataclass
class Frame:
    tag: str
    attrs: dict
    scopes: set
    hidden: bool
    collapsed: bool


@dataclass
class Anchor:
    href: str
    text: str
    attrs: dict
    scopes: set
    hidden: bool
    collapsed: bool


class Page(HTMLParser):
    def __init__(self, data):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.anchors = []
        self.buttons = []
        self.active_actions = []
        self.head_tags = []
        self.titles = []
        self.ld = []
        self.active_text = None
        self.hero_seen = False
        self.feed(data)
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = set((attrs.get('class') or '').split())
        parent = self.stack[-1] if self.stack else None
        scopes = set(parent.scopes if parent else ())
        if tag == 'head': scopes.add('head')
        if tag == 'main' or attrs.get('role') == 'main': scopes.add('main')
        if tag == 'nav': scopes.add('nav')
        if tag == 'footer': scopes.add('footer')
        if tag == 'section' and ('aqr-hero-main' in classes or attrs.get('id') == 'top'):
            scopes.add('home-hero')
            self.hero_seen = True
        if 'aqr-hero-actions' in classes: scopes.add('hero-actions')
        hidden = bool(parent and parent.hidden) or 'hidden' in attrs or tag in {'template', 'script', 'style'}
        # Closed native details can keep real crawlable anchors without default visual density.
        collapsed = bool(parent and (parent.collapsed or (parent.tag == 'details' and 'open' not in parent.attrs and tag != 'summary')))
        if tag == 'a' and attrs.get('href'):
            action = Anchor(attrs['href'], '', attrs, scopes.copy(), hidden, collapsed)
            self.anchors.append(action)
            self.active_actions.append((tag, action))
        if tag == 'button':
            action = Anchor('', '', attrs, scopes.copy(), hidden, collapsed)
            self.buttons.append(action)
            self.active_actions.append((tag, action))
        if 'head' in scopes:
            if tag in {'meta', 'link'}: self.head_tags.append((tag, attrs))
            if tag == 'title': self.active_text = ('title', '')
            if tag == 'script' and (attrs.get('type') or '').lower() == 'application/ld+json':
                self.active_text = ('ld', '')
        if tag not in VOID:
            self.stack.append(Frame(tag, attrs, scopes, hidden, collapsed))

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID: self.handle_endtag(tag)

    def handle_data(self, data):
        if self.active_text:
            self.active_text = (self.active_text[0], self.active_text[1] + data)
        for _, action in self.active_actions: action.text += data

    def handle_endtag(self, tag):
        if self.active_text and ((tag == 'title' and self.active_text[0] == 'title') or (tag == 'script' and self.active_text[0] == 'ld')):
            kind, value = self.active_text
            if kind == 'title': self.titles.append(value)
            else: self.ld.append(json.loads(value))
            self.active_text = None
        if tag in {'a', 'button'}:
            for index in range(len(self.active_actions)-1, -1, -1):
                if self.active_actions[index][0] == tag:
                    _, action = self.active_actions.pop(index)
                    action.text = ' '.join(action.text.split())
                    break
        for index in range(len(self.stack)-1, -1, -1):
            if self.stack[index].tag == tag:
                del self.stack[index:]
                break

    def metadata(self):
        result = {}
        for tag, attrs in self.head_tags:
            if tag == 'meta':
                key = (attrs.get('name') or attrs.get('property') or '').lower()
                if key in META_KEYS or key.startswith('og:') or key.startswith('twitter:'):
                    result.setdefault(key, []).append(attrs.get('content'))
            elif 'canonical' in (attrs.get('rel') or '').lower().split():
                result.setdefault('canonical', []).append(attrs.get('href'))
        result['title'] = self.titles
        result['json-ld'] = self.ld
        return result


def read_routes(dist):
    tree = ET.parse(dist / 'sitemap.xml')
    routes = []
    for node in tree.findall('.//{*}loc'):
        url = urlsplit((node.text or '').strip())
        if (url.scheme, url.netloc) != ('https', 'appliedquantitativereasoning.com') or url.query or url.fragment:
            raise ValueError(f'Noncanonical sitemap loc: {node.text!r}')
        route = normalize_path(url.path)
        if '..' in route.split('/') or not route.startswith('/'):
            raise ValueError(f'Invalid route: {route!r}')
        if route in routes: raise ValueError(f'Duplicate sitemap route: {route}')
        routes.append(route)
    if '/' not in routes: raise ValueError('Root route missing')
    return routes


def read_dist(dist):
    routes = read_routes(dist)
    pages = {}
    for route in routes:
        path = dist / route.strip('/') / 'index.html'
        pages[route] = Page(path.read_text(encoding='utf-8'))
    return routes, pages


def graph_walk(routes, pages):
    edges = {route: {t for a in page.anchors if (t := target_route(route, a.href)) in routes} for route, page in pages.items()}
    depth = {'/': 0}
    queue = deque(['/'])
    while queue:
        route = queue.popleft()
        for target in sorted(edges[route]):
            if target not in depth:
                depth[target] = depth[route] + 1
                queue.append(target)
    return edges, depth


def prominent(action):
    return 'home-hero' in action.scopes and not action.hidden and not action.collapsed and (
        not action.href or action.attrs.get('role') == 'button'
        or any(PROMINENT_CLASS.search(c) for c in (action.attrs.get('class') or '').split())
    )


def ui_counts(routes, pages, depth):
    h = pages['/']; r = pages['/resources']
    actions = [a for a in h.anchors + h.buttons if prominent(a)]
    poster_links = [a for a in r.anchors if 'main' in a.scopes and 'nav' not in a.scopes and 'footer' not in a.scopes and (target_route('/resources', a.href) or '').startswith('/classroom-posters')]
    default_poster_links = [a for a in poster_links if not a.hidden and not a.collapsed]
    home_route_links = [a for a in h.anchors if target_route('/', a.href) in routes]
    action_group = [a for a in h.anchors + h.buttons if 'hero-actions' in a.scopes and not a.hidden and not a.collapsed]
    return {'home_hero_found': h.hero_seen,
            'home_route_link_count': len(home_route_links),
            'home_route_link_counts': dict(sorted(Counter(target_route('/', a.href) for a in home_route_links).items())),
            'home_prominent_hero_action_count': len(actions),
            'home_prominent_hero_actions': [{'text': a.text, 'href': a.href, 'class': a.attrs.get('class')} for a in actions],
            'home_hero_group_all_actions': [{'text': a.text, 'href': a.href, 'class': a.attrs.get('class')} for a in action_group],
            'resource_default_poster_count': len(default_poster_links),
            'resource_default_poster_links': [{'text': a.text, 'href': a.href} for a in default_poster_links],
            'resource_all_static_poster_count': len(poster_links),
            'student_tool_shortest_anchor_depths': {route: depth.get(route) for route in sorted(STUDENT_PATHS)}}


def compare(baseline, candidate):
    br, bp = read_dist(baseline); cr, cp = read_dist(candidate)
    be, bd = graph_walk(br, bp); ce, cd = graph_walk(cr, cp)
    baseline_unreachable = sorted(set(br) - bd.keys()); candidate_unreachable = sorted(set(cr) - cd.keys())
    errors = []
    if len(br) != 30: errors.append(f'Expected 30 baseline routes, got {len(br)}')
    if set(br) != set(cr): errors.append(f'Route set changed: removed={sorted(set(br)-set(cr))}; added={sorted(set(cr)-set(br))}')
    metadata_changes = {}
    for route in sorted(set(br) & set(cr)):
        b = bp[route].metadata(); c = cp[route].metadata()
        changed = sorted(k for k in b.keys() | c.keys() if b.get(k) != c.get(k))
        if changed: metadata_changes[route] = changed
        for key in ('title', 'description', 'canonical', 'og:url', 'json-ld'):
            if len(c.get(key, [])) != 1 or not c[key][0]: errors.append(f'{route}: candidate missing or duplicates {key}')
        if c.get('canonical') != [ORIGIN + route] or c.get('og:url') != [ORIGIN + route]: errors.append(f'{route}: canonical/og:url differs from real route')
        if any('noindex' in str(value).lower() for value in c.get('robots', []) + c.get('googlebot', [])): errors.append(f'{route}: indexable route marked noindex')
    if metadata_changes: errors.append(f'Head metadata or semantic JSON-LD changed on {len(metadata_changes)} routes')
    for filename in ('sitemap.xml', 'robots.txt', 'llms.txt'):
        if (baseline / filename).read_bytes() != (candidate / filename).read_bytes(): errors.append(f'{filename} byte content changed')
    # No regressions in crawlability, and all indexed routes must be discoverable.
    if candidate_unreachable: errors.append(f'Candidate orphan routes: {candidate_unreachable}; baseline orphan routes: {baseline_unreachable}')
    missing_direct = sorted(HOME_DIRECT - ce['/'])
    if missing_direct: errors.append(f'Existing tested homepage direct entry points missing: {missing_direct}')
    too_deep = {route: cd.get(route) for route in sorted(STUDENT_PATHS) if cd.get(route, 999) > 2}
    if too_deep: errors.append(f'Student destinations not within two real anchor hops of root: {too_deep}')
    base_ui = ui_counts(br, bp, bd); new_ui = ui_counts(cr, cp, cd)
    if not new_ui['home_hero_found']: errors.append('Homepage hero marker not recognized; inspect candidate and update static selector deliberately')
    if new_ui['home_prominent_hero_action_count'] > 2: errors.append('More than two prominent home hero actions by button/CTA markup')
    if new_ui['resource_all_static_poster_count'] != 1: errors.append('Resource Finder must contain exactly one poster collection link, including collapsed links')
    if new_ui['resource_default_poster_count'] != 1: errors.append('Default resource main must contain exactly one poster collection link')
    elif target_route('/resources', new_ui['resource_default_poster_links'][0]['href']) not in {'/classroom-posters', '/classroom-posters/all'}:
        errors.append('Default resource poster link leads to a single category, not the complete collection')
    for file, label in [('aqr-grade-tracker.xlsx', 'Download grade tracker (.xlsx)'), ('aqr-grade-tracker-field-guide.pdf', 'Download field guide (PDF)')]:
        links = [a for a in cp['/grade-tracker'].anchors if a.href == '/grade-tracker/' + file]
        if len(links) != 1 or links[0].text != label or 'download' not in links[0].attrs:
            errors.append(f'Grade Tracker must have one named download for {file}')
    result = {'pass': not errors, 'baseline_routes': len(br), 'candidate_routes': len(cr), 'baseline_unreachable': baseline_unreachable,
              'candidate_unreachable': candidate_unreachable, 'metadata_changes': metadata_changes,
              'baseline': base_ui, 'candidate': new_ui, 'errors': errors,
              'browser_required': ['Confirm actual visual CTA prominence and resource default display at desktop/Chromebook/mobile; CSS/JS state not proven by a static parser.', 'Check keyboard/mobile nav, resource search and filters, all poster/gallery paths, Grade Tracker downloads and existing vocabulary/Data Detective workflows using existing browser suites.']}
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--baseline', type=Path, required=True)
    parser.add_argument('--candidate', type=Path)
    args = parser.parse_args()
    try:
        if args.candidate:
            result = compare(args.baseline, args.candidate)
        else:
            routes, pages = read_dist(args.baseline)
            _, depths = graph_walk(routes, pages)
            result = {'pass': True, 'mode': 'baseline observation, not acceptance', 'routes': len(routes), 'unreachable': sorted(set(routes)-depths.keys()), 'counts': ui_counts(routes, pages, depths)}
    except (OSError, ValueError, KeyError, ET.ParseError) as error:
        result = {'pass': False, 'errors': [str(error)]}
    print(json.dumps(result, indent=2, ensure_ascii=False))
    return 0 if result['pass'] else 1


if __name__ == '__main__': sys.exit(main())
