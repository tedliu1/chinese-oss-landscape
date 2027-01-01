import json, re, base64, zlib

def main(query: str):
    stats, rows = json.loads(zlib.decompress(base64.b64decode('__DATA__')))
    def clean(x):
        return re.sub(r'[^a-z0-9一-龥]', '', x.lower())
    def grams(x):
        return set(x[i:i+2] for i in range(len(x)-1))
    query = re.sub(r'^\[(?:zh-CN|zh-TW|en)\]\s*', '', query)
    query = re.sub(r'(?i)(?<![a-z])ai(?![a-z])', '人工智能', query)
    query = query.replace('融資','融资').replace('專案','项目').replace('項目','项目').replace('資料庫','数据库')
    q = clean(query.replace('開源','开源').replace('機器人','机器人').replace('軟體','软件').replace('人工智慧','人工智能'))
    terms = grams(q)
    def score(row):
        names, facts = row
        bonus = max([min(len(k),16)*4 for k in map(clean,names) if len(k)>1 and k in q] or [0])
        return bonus + len(terms & grams(clean(facts.split('https:')[0])))
    ranked = sorted(rows,key=score,reverse=True)
    return {'context': stats+'\n'+'\n'.join(x[1][:650] for x in ranked[:12] if score(x))}
