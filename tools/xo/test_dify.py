"""Exercise the generated retrieval node without model credentials."""
import json
from pathlib import Path
import unittest


class DSL(unittest.TestCase):
    def test_snapshot(self):
        raw = Path('dify-review.yml').read_bytes()
        self.assertEqual(raw, Path('xo.yml').read_bytes())
        nodes = json.loads(raw)['workflow']['graph']['nodes']
        self.assertEqual([n['data']['type'] for n in nodes], ['start','code','llm','answer'])
        ns = {}
        exec(nodes[1]['data']['code'], ns)
        for query, expected in [
            ('地图收录了多少项目', ['389 条', '236', '147', '44 条融资记录']),
            ('[zh-CN] 有哪些 AI 项目', ['"人工智能":72', 'FATE']),
            ('[zh-TW] Tapdata 融資', ['合计', 'tapdata.net/financing-news.html']),
            ('巨杉数据库融资', ['中金资本', 'news.sequoiadb.com']),
            ('Vanus 2026年融资', ['2026-01', '未披露']),
            ('未来速度融资', ['耀途资本']),
            ('[en] Compare Doris and TiDB', ['Apache Doris', 'TiDB']),
        ]:
            with self.subTest(query=query):
                result = ns['main'](query)['context']
                for text in expected:
                    self.assertIn(text, result)
