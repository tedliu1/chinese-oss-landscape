# 小 O 评审页 v0.9.9

本目录用于独立评审，不替代 site/catalog.yml 的正式收录流程。数据来自 v0.9.6 公开资料快照及新增项目原始仓库，证据网址保存在 map.json 的 sources、resources 和条目 links 中。跨领域条目只计一次。候选与单独的年报条目不计入 389 条目录。分类为编辑判断，待核来源仍需核实。繁体采用逐字转换，英文覆盖入口、领域和检索摘要，保留原名和原始资料语言。

在本目录执行以下命令。需要 Python 3.10+ 和 Node 22+。

```sh
python3 build.py
python3 verify.py
node test.cjs
node test-api.mjs
cp xO-v0.9.9.html ../../site/pages/xo.html
```

build.py 同步生成静态页、SQLite、推理上下文和 Dify 导入文件 xo.yml。线上站点原构建流程将 site/pages 内容复制到根目录。不要手改生成物。Dify 工作流用检索节点读取内嵌快照，输出带来源的候选给 DeepSeek。导入独立应用后需核对供应商、模型和实际问答，再单独发布。每次更新数据需要重新导入或更新节点，未设置自动同步。

独立 Netlify 项目的基目录设为 tools/xo，使用本目录的 netlify.toml。服务端设置 DIFY_API_KEY 指向已校验的聊天应用，或在 AI Gateway 可用时配置 XO_MODEL 及服务端 OPENAI_BASE_URL、OPENAI_API_KEY。只在函数环境配置凭据。启用前确认额度和限流。手动提交时自动请求在线回答。示例、筛选和语言切换仅查本地快照。无服务配置时仅显示本地结果。测试使用模拟服务，不验证供应商额度和回答质量。

## 商业化数据

商业化路径、投融资披露和应用案例分开维护。每条关系引用 sources 中的公开原文。项目只在有公开项目在先和核心成员创业两项证据时归入「项目先行」。publicBy 表示最迟已有公开项目的时间，不能用作首次开源日。企业并购与项目团队创业分别统计。企业提供产品不代表其拥有上游项目。

融资归属于企业。date 为公开披露日期（含报道日期），completedMonth 为材料明确提及的完成月份，缺失时保留空值。reportedMonth 表示资料库记录的月份，不推定公告日或交割日。金额未披露时 amount 和 currency 均为空，qualifier 为「未披露」。stages 记录合并披露包含的轮次，筛选任一轮时只展示合计。amount 以原币为单位，与 currency 和 qualifier 一并使用。「近」和「超过」保留比较基准，「数百万」不填数值。合并披露不拆成多个金额。leadInvestors 与 otherInvestors 仅记录已核实的投资方，名单可能不完整。禁止从采用案例推算收入或付费客户数。样本不代表全国。

商业化数据由 build.py 和 commerce.py 同步生成 SQLite、网页、Dify 与在线推理检索资料。可测试「哪些项目后来成立了公司」「Kyligence 的融资情况」「哪些项目按年订阅」「谁在用 TiDB」。英文与繁体检索覆盖度仍低于简体。

### 商业化来源增量检查

在本目录运行 `python refresh.py > /tmp/xo-review.json`。初始清单为 2027-01-02 读取的 32 个项目 README 和 2023 至 2025 年《中国开源年度报告》商业化篇。仅比对公开 GitHub 文件内容标识，无法覆盖外部融资新闻。清单随项目收录人工增补。也可用 GitHub 连接器逐文件获取 sha，按 source-baseline.json 的键组织，再用 `python refresh.py --observations /tmp/observed.json` 比较。运行 `python -m unittest test_refresh` 检查变化、缺失与恢复。

review 列出待查来源，failures 单列读取失败并返回退出码 2。内容变化无法证明新增融资。先读原文并核实项目、主体、日期、币种、轮次及合计口径，经复核再单独提交 map.json 和已审来源的新标识。未审核的变化持续显示。此程序不写入数据库，不发布网站。
