# 小 O v0.10.3 检索对照实验

仅在 tools/xo 下运行，线上应用和前端保持 v0.10.2。题目和检索词固定，避免把真实访客提问或个人信息发到外部。6 题只查地图，24 题查公开来源。每题最多取 5 条摘要。第三方摘要未经复核不可写入目录。

运行 python build.py 和 node pilot/test.mjs 验证环境。node pilot/search.mjs 默认只演练。仅在批准费用后通过服务端环境变量 PERPLEXITY_API_KEY 提供专用密钥。无需把密钥写入仓库。执行示例如下。

```sh
node pilot/search.mjs fast 24 > pilot-fast.json
node pilot/search.mjs standard 144 > pilot-standard.json
python pilot/build_flow.py pilot-fast.json pilot-standard.json
```

预算单位为千分之一美元，快速每次预留 1，标准预留 5。两次运行共享本地 .xo-pilot 目录，按顺序执行，保留该目录才能防止重跑计费。上限仅约束本次本地实验，未限制账户总支出。失败停批，超时仍占用预算。不得把缓存和包含网页摘录的工作流提交到仓库。

先检查两份输出中的 status、ms 和 sources。dry-run、budget 和错误都不代表完成检索。只在独立的 Dify 测试环境导入 pilot-flow.yml。原问题查快照，前加 [fast] 或 [standard] 用对应的检索结果重放。未填写搜索结果时不模拟联网成功。按同一题目比较官方来源命中、结论可核验程度、日期、延迟及费用。Dify 推理另计。此阶段不向访客开放任意付费搜索。

独立 Netlify 私有实验项目以 tools/xo/pilot 为基目录。先确认访问限制，首次构建不配置密钥。只在该项目 Production 设置密钥和 PILOT_COMMIT（审核过的完整提交 SHA），手动触发一次。只发布静态检索报告。立即移除 PILOT_COMMIT 并停用自动构建。同一提交重复构建可能重新收费，预算仅限单次构建。禁止在公开站点配置实验。
