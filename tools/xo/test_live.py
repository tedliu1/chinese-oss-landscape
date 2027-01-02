import json
import unittest
from pathlib import Path

class LiveSearch(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        flow = json.loads(Path('dify-live.yml').read_text())['workflow']
        assert flow['environment_variables'][0]['value']=='' and flow['environment_variables'][0]['value_type']=='secret'
        cls.nodes=flow['graph']['nodes']
        cls.lookup,cls.filter={},{}
        exec(cls.nodes[1]['data']['code'],cls.lookup)
        exec(cls.nodes[4]['data']['code'],cls.filter)

    def test_routes(self):
        for question, keyword in json.loads(Path('pilot/questions.json').read_text()):
            out=self.lookup['main']('[zh-CN] '+question)
            self.assertIn('389 条',out['context'])
            self.assertEqual(bool(keyword),bool(out['payload']),question)
            if keyword:
                self.assertEqual(json.loads(out['payload']),dict(query=question,max_results=5,search_type='fast'))

    def test_boundary(self):
        for q in ('[zh-TW] 開源地圖最新統計','[en] Which AI projects are in the map?', '开源地图最新收录项目总数','OpenRank 影响力第一名','请列出 AI 项目','不联网查 Tapdata 融资','开源项目融资 test@example.org','开源项目 API key','最近机器人 13812345678','最新天气','比较 TiDB 和 Doris'):
            self.assertEqual(self.lookup['main'](q)['mode'],'local',q)
        for q in ('[zh-TW] 最近機器人專案融資','[en] latest Dify funding','灵波机器人开源了什么？'):
            self.assertEqual(self.lookup['main'](q)['mode'],'web',q)
        http=self.nodes[3]['data']
        self.assertFalse(http['retry_config']['retry_enabled'])
        self.assertEqual(http['error_strategy'],'default-value')
        self.assertEqual(http['url'],'https://api.perplexity.ai/search')

    def test_evidence(self):
        fn=self.filter['main']
        for status in (0,401,429,500,200):
            self.assertIn('未取得',fn('not json',status)['context'])
        body=json.dumps({'results':[dict(url=u,snippet='sample') for u in ['https://apache.org/#a','https://apache.org/#b','javascript:alert(1)','https://a@b.com','http://example.org','https://127.0.0.1/']]})
        self.assertEqual(fn(body,200)['context'].count('sample'),1)
        self.assertNotIn('sample',fn(body,429)['context'])
