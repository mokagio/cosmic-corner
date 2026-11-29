import pathlib
import sys
import unittest

sys.path.insert(0, str(pathlib.Path(__file__).parent.parent))

import build  # noqa: E402

PAGE = """<!doctype html>
<html>
<head>
<title>The Big Bang</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Spectral&display=swap">
<link rel="stylesheet" href="../styles.css">
</head>
<body>
<img src="../assets/plate.jpg" alt="">
<img src="data:image/png;base64,AAAA" alt="">
<img src="https://example.com/remote.jpg" alt="">
<script src="../main.js"></script>
</body>
</html>"""


class StylesheetHrefTest(unittest.TestCase):
    def test_finds_the_local_stylesheet_and_skips_remote_fonts(self):
        self.assertEqual(build.stylesheet_href(PAGE), "../styles.css")


class InlineCssUrlsTest(unittest.TestCase):
    def test_replaces_each_url_with_its_resolved_form(self):
        css = '.a { background: url("a.jpg"); } .b { background: url("b.png"); }'
        out = build.inline_css_urls(css, lambda ref: f"data:{ref}")
        self.assertEqual(
            out,
            '.a { background: url("data:a.jpg"); } .b { background: url("data:b.png"); }',
        )


class RenderTest(unittest.TestCase):
    def setUp(self):
        self.out = build.render(
            PAGE,
            css="body{}",
            read_script=lambda src: f"// {src}",
            resolve_src=lambda src: f"data:{src}",
        )

    def test_leads_with_title_fonts_and_inline_style(self):
        self.assertTrue(
            self.out.startswith(
                "<title>The Big Bang</title>\n"
                '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Spectral&display=swap">\n'
                "<style>\nbody{}\n</style>\n"
            )
        )

    def test_drops_the_document_skeleton(self):
        for tag in ("<!doctype", "<html", "<head", "<body", "</body>"):
            self.assertNotIn(tag, self.out)

    def test_inlines_scripts(self):
        self.assertIn("<script>\n// ../main.js\n</script>", self.out)
        self.assertNotIn('<script src="', self.out)

    def test_inlines_local_srcs_only(self):
        self.assertIn('src="data:../assets/plate.jpg"', self.out)
        self.assertIn('src="data:image/png;base64,AAAA"', self.out)
        self.assertIn('src="https://example.com/remote.jpg"', self.out)


if __name__ == "__main__":
    unittest.main()
