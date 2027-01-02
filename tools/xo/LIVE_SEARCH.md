# 小 O v0.10.3 联网检索

在 tools/xo 下运行以下命令。dify-review.yml 是原快照工作流，dify-live.yml 是完整的联网工作流。两者使用同一份目录数据。地图统计仍标注 v0.10.2 快照日期。

```sh
python build.py
python make_live.py
python -m unittest test_live test_dify test_refresh
node test-api.mjs
node pilot/test.mjs
```

导入前导出当前工作流，保留历史发布版本。仅在 Dify 的 Secret 环境变量 PERPLEXITY_API_KEY 中输入密钥。不要把密钥填进 DSL、提示词、前端或日志。先在草稿预览中检查下列问题的运行轨迹。

- “中国开源地图收录多少条？”只查地图。
- “Harbor 在 CNCF 的毕业公告是哪一天？”应有一次 HTTP 200、相关官方链接、可核实的日期。
- 在尚未配置密钥的草稿中验证联网失败能回退到快照，再配置密钥。不要将空密钥草稿发布。
- 验证后发布，在原站复测。若有异常，通过版本历史还原，或重新导入原工作流并发布。

每个走联网分支的问题会将去掉界面语言标记后的提问发往 Perplexity。过滤部分常见敏感格式，无法识别所有个人信息。请勿输入私人资料。只发一条 Fast Search 请求，最多五个来源。限流或失败不在本轮重试。未提供跨会话总限额，需在供应商控制台监测余额。网络结果只供回答使用，不写入目录。前端保持不变。
