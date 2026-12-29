import tempfile
import unittest
from pathlib import Path

from verify_calm_dist import ORIGIN, Page, compare, graph_walk, target_route


ROUTES = ['/', '/resources', '/classroom-posters', '/course-overview', '/student-guide', '/grade-tracker', '/data-detective', '/vocabulary', '/vocabulary/arcade', *[f'/route{i}' for i in range(21)]]


def make_dist(folder, *, duplicate_poster=False, extra_hero=False, meta_change=False, orphan=False, baseline=False, collapsed_poster=False, duplicate_download=False):
    folder.mkdir(exist_ok=True)
    sitemap = '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + ''.join(f'<url><loc>{ORIGIN}{route}</loc></url>' for route in ROUTES) + '</urlset>'
    (folder/'sitemap.xml').write_text(sitemap)
    (folder/'robots.txt').write_text(f'Sitemap: {ORIGIN}/sitemap.xml\n')
    (folder/'llms.txt').write_text('Fixture LLM index\n')
    for route in ROUTES:
        body = ''
        if route == '/':
            body = '<section class="aqr-hero-main"><a class="aqr-button" href="/vocabulary/arcade">Play</a><a class="aqr-button" href="/resources">Resources</a>'
            if extra_hero or baseline: body += '<a class="aqr-button" href="/course-overview">Course</a>'
            body += '</section><a href="/vocabulary">Vocabulary</a><a href="/course-overview">Course</a>'
        if route == '/resources':
            body = '<a href="/classroom-posters">Posters</a><a href="/data-detective">Data Detective</a><a href="/grade-tracker">Tracker</a><a href="/student-guide">Guide</a>'
            if duplicate_poster or baseline: body += '<a href="/classroom-posters">More posters</a>'
            if collapsed_poster or baseline: body += '<details><summary>More</summary><a href="/classroom-posters">Collapsed poster link</a></details>'
        if route == '/grade-tracker':
            pair = '<a href="/grade-tracker/aqr-grade-tracker.xlsx" download>Download grade tracker (.xlsx)</a><a href="/grade-tracker/aqr-grade-tracker-field-guide.pdf" download>Download field guide (PDF)</a>'
            body = pair * (2 if baseline or duplicate_download else 1)
        if route == '/course-overview':
            body = ''.join(f'<a href="{r}">{r}</a>' for r in ROUTES[9:] if not ((orphan or baseline) and r == '/route20'))
        description = 'changed' if meta_change and route == '/student-guide' else 'fixture'
        html = f'<!doctype html><html><head><title>Fixture</title><meta name="description" content="{description}"><link rel="canonical" href="{ORIGIN}{route}"><meta property="og:url" content="{ORIGIN}{route}"><script type="application/ld+json">{{"name":"fixture","url":"{ORIGIN}{route}"}}</script></head><body><main>{body}</main></body></html>'
        path = folder / route.strip('/') / 'index.html'; path.parent.mkdir(parents=True,exist_ok=True); path.write_text(html)


class StaticAudit(unittest.TestCase):
    def run_pair(self, **kwargs):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            make_dist(root/'base', baseline=True)
            make_dist(root/'new', **kwargs)
            return compare(root/'base', root/'new')

    def test_reports_existing_baseline_orphan_and_candidate_repairs_it(self):
        result = self.run_pair()
        self.assertTrue(result['pass'], result['errors'])
        self.assertEqual(result['baseline_unreachable'], ['/route20'])
        self.assertEqual(result['candidate_unreachable'], [])
        self.assertEqual(result['candidate']['resource_default_poster_count'], 1)
        self.assertEqual(result['candidate']['resource_all_static_poster_count'], 1)
        self.assertEqual(result['candidate']['home_prominent_hero_action_count'], 2)

    def test_orphan_fails(self):
        result = self.run_pair(orphan=True)
        self.assertFalse(result['pass'])
        self.assertEqual(result['candidate_unreachable'], ['/route20'])

    def test_more_than_two_ctas_fails(self):
        result = self.run_pair(extra_hero=True)
        self.assertFalse(result['pass'])
        self.assertEqual(result['candidate']['home_prominent_hero_action_count'], 3)

    def test_repeated_default_poster_link_fails(self):
        result = self.run_pair(duplicate_poster=True)
        self.assertFalse(result['pass'])
        self.assertEqual(result['candidate']['resource_default_poster_count'], 2)

    def test_collapsed_duplicate_poster_fails(self):
        result = self.run_pair(collapsed_poster=True)
        self.assertFalse(result['pass'])
        self.assertEqual(result['candidate']['resource_all_static_poster_count'], 2)

    def test_duplicate_grade_tracker_download_fails(self):
        result = self.run_pair(duplicate_download=True)
        self.assertFalse(result['pass'])
        self.assertTrue(any('Grade Tracker' in error for error in result['errors']))

    def test_metadata_change_fails(self):
        result = self.run_pair(meta_change=True)
        self.assertFalse(result['pass'])
        self.assertEqual(result['metadata_changes'], {'/student-guide':['description']})

    def test_real_anchors_not_hash_route_or_external(self):
        self.assertIsNone(target_route('/', '#/resources'))
        self.assertIsNone(target_route('/', 'https://else.example/resources'))
        self.assertEqual(target_route('/', '/resources/?search=x#section'), '/resources')
        p = Page('<main><details><summary>Toggle</summary><a href="/resources">Hidden by native details</a></details></main>')
        _, depth = graph_walk(['/', '/resources'], {'/':p, '/resources':Page('<main></main>')})
        self.assertEqual(depth['/resources'], 1)
        self.assertEqual(p.anchors[0].collapsed, True)


if __name__ == '__main__': unittest.main()
