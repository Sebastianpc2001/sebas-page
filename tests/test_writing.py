import unittest
import os
import sys
import subprocess
import tempfile
import shutil
from pathlib import Path

SCRIPT_PATH = os.path.join(os.path.dirname(__file__), '..', 'scripts', 'build_writing.py')


def _create_post(posts_dir: str, slug: str, title: str, date: str = None,
                 thread: str = None, body: str = 'Sample paragraph.') -> None:
    """Write a Markdown fixture file for a writing post."""
    lines = [f'Title: {title}']
    if date is not None:
        lines.append(f'Date: {date}')
    if thread is not None:
        lines.append(f'Thread: {thread}')
    lines.append('')  # blank line before body
    lines.append(body)
    content = '\n'.join(lines)
    filepath = os.path.join(posts_dir, f'{slug}.md')
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)


def _run_script(root: str) -> subprocess.CompletedProcess:
    """Execute build_writing.py on the given root directory."""
    script = Path(root) / "scripts" / "build_writing.py"
    script.parent.mkdir(exist_ok=True)
    shutil.copyfile(SCRIPT_PATH, script)
    cmd = [sys.executable, str(script)]
    return subprocess.run(cmd, cwd=root, capture_output=True, text=True)


class TestBuildWriting(unittest.TestCase):
    """Black‑box tests for the writing page builder."""

    def setUp(self):
        self.root = tempfile.mkdtemp()
        self.posts_dir = os.path.join(self.root, 'writing', 'posts')
        os.makedirs(self.posts_dir)
        self.unrelated_dir = os.path.join(self.root, 'unrelated')
        os.makedirs(self.unrelated_dir)

    def tearDown(self):
        shutil.rmtree(self.root)

    def _assert_index_lists_posts(self, root: str, expected_slugs: list):
        """Check that writing/index.html contains the slugs in the given order."""
        index_path = os.path.join(root, 'writing', 'index.html')
        self.assertTrue(os.path.exists(index_path), 'writing/index.html not generated')
        with open(index_path, encoding='utf-8') as f:
            content = f.read()
        for slug in expected_slugs:
            self.assertIn(f'/{slug}/', content, f'Slug {slug} not found in index')
        # Verify order: each slug should appear later than the previous one
        positions = [content.find(f'/{slug}/') for slug in expected_slugs]
        for i in range(1, len(positions)):
            self.assertGreater(positions[i], positions[i-1],
                               f'Slug {expected_slugs[i]} appears before {expected_slugs[i-1]} in index')

    def _assert_post_page_exists(self, root: str, slug: str):
        """Verify that writing/<slug>/index.html exists."""
        page = os.path.join(root, 'writing', slug, 'index.html')
        self.assertTrue(os.path.exists(page), f'Post page for {slug} not generated')

    def _assert_post_page_not_exists(self, root: str, slug: str):
        """Verify that writing/<slug>/index.html does not exist."""
        page = os.path.join(root, 'writing', slug, 'index.html')
        self.assertFalse(os.path.exists(page), f'Post page for {slug} should have been removed')

    def test_sorting_newest_first_then_undated(self):
        """Posts with dates appear newest first, undated ones appear last."""
        _create_post(self.posts_dir, 'post-a', 'Post A', date='2024-03-01')
        _create_post(self.posts_dir, 'post-b', 'Post B', date='2024-01-15')
        _create_post(self.posts_dir, 'post-c', 'Post C')  # no date
        proc = _run_script(self.root)
        self.assertEqual(proc.returncode, 0, f'Script failed:\n{proc.stderr}')
        # Expected order: newest date first, then undated (post-c last)
        self._assert_index_lists_posts(self.root, ['post-a', 'post-b', 'post-c'])
        for slug in ['post-a', 'post-b', 'post-c']:
            self._assert_post_page_exists(self.root, slug)

    def test_escaped_title(self):
        """HTML characters in the title are escaped in the output."""
        title = 'Hello & <World>'
        _create_post(self.posts_dir, 'escape-test', title)
        proc = _run_script(self.root)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        index_path = os.path.join(self.root, 'writing', 'index.html')
        with open(index_path, encoding='utf-8') as f:
            index_html = f.read()
        self.assertIn('Hello &amp; &lt;World&gt;', index_html,
                      'Title not escaped in index')
        page_path = os.path.join(self.root, 'writing', 'escape-test', 'index.html')
        with open(page_path, encoding='utf-8') as f:
            page_html = f.read()
        self.assertIn('Hello &amp; &lt;World&gt;', page_html,
                      'Title not escaped in post page')

    def test_markdown_and_sharing_and_valid_thread(self):
        """Body is rendered as Markdown; sharing link and thread URL are present."""
        body = '**bold text**\n\n*italic*'
        thread = 'https://x.com/example/status/123456789'
        _create_post(self.posts_dir, 'md-thread', 'Markdown & Thread',
                     thread=thread, body=body)
        proc = _run_script(self.root)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        page_path = os.path.join(self.root, 'writing', 'md-thread', 'index.html')
        with open(page_path, encoding='utf-8') as f:
            html = f.read()
        # Markdown rendering
        self.assertIn('<strong>bold text</strong>', html,
                      'Markdown bold not rendered')
        self.assertIn('<em>italic</em>', html,
                      'Markdown italic not rendered')
        # Thread link (could be a direct link or a sharing link)
        self.assertIn(thread, html,
                      'Thread URL not present in post page')
        # Sharing link (e.g., Twitter intent)
        self.assertIn('share', html.lower(),
                      'Sharing link not present in post page')

    def test_missing_posts_empty_archive(self):
        """With no posts, the script generates an empty archive index."""
        proc = _run_script(self.root)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        index_path = os.path.join(self.root, 'writing', 'index.html')
        self.assertTrue(os.path.exists(index_path),
                        'writing/index.html should exist even without posts')
        with open(index_path, encoding='utf-8') as f:
            content = f.read()
        # Should not contain any post links
        self.assertNotIn('<li><a', content,
                         'Index should not list any posts')
        # Verify the index is not empty (contains at least a title or header)
        self.assertTrue(len(content) > 100,
                        'Empty archive index seems too small')

    def test_removed_post_cleans_generated_output_preserves_unrelated_dir(self):
        """Removing a post deletes its output directory but keeps unrelated dir."""
        _create_post(self.posts_dir, 'keep', 'Keep Me')
        _create_post(self.posts_dir, 'remove', 'Remove Me')
        proc1 = _run_script(self.root)
        self.assertEqual(proc1.returncode, 0, proc1.stderr)
        # Verify both pages exist
        self._assert_post_page_exists(self.root, 'keep')
        self._assert_post_page_exists(self.root, 'remove')
        # Remove one post file
        os.remove(os.path.join(self.posts_dir, 'remove.md'))
        proc2 = _run_script(self.root)
        self.assertEqual(proc2.returncode, 0, proc2.stderr)
        # Check that the removed post's page is gone
        self._assert_post_page_not_exists(self.root, 'remove')
        # Check that the kept post's page still exists
        self._assert_post_page_exists(self.root, 'keep')
        # Check that the unrelated directory is untouched
        self.assertTrue(os.path.exists(self.unrelated_dir),
                        'Unrelated directory was removed')
        # Index should list only the kept post
        self._assert_index_lists_posts(self.root, ['keep'])

    def test_invalid_thread_negative_control(self):
        """Invalid thread URL causes non‑zero exit and does not overwrite index."""
        # Create a previous valid index (simulate a prior successful build)
        index_dir = os.path.join(self.root, 'writing')
        os.makedirs(index_dir, exist_ok=True)
        previous_index = '<html><body>Previous valid index</body></html>'
        with open(os.path.join(index_dir, 'index.html'), 'w', encoding='utf-8') as f:
            f.write(previous_index)
        # Create a post with an invalid thread pattern
        invalid_thread = 'https://x.com/user/notstatus/abc'
        _create_post(self.posts_dir, 'bad-thread', 'Bad Thread',
                     thread=invalid_thread)
        proc = _run_script(self.root)
        self.assertNotEqual(proc.returncode, 0,
                            'Script should fail with invalid thread')
        # The index file must remain unchanged
        with open(os.path.join(index_dir, 'index.html'), encoding='utf-8') as f:
            final_index = f.read()
        self.assertEqual(final_index, previous_index,
                         'Index was overwritten despite invalid thread')
        # The post page should NOT have been generated
        self._assert_post_page_not_exists(self.root, 'bad-thread')


if __name__ == '__main__':
    unittest.main()
