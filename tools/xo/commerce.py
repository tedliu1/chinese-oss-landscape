"""Render evidence without treating rounded funding, combined rounds or adoption as sales."""
def financing(a):
    number=a['amount']
    if number is None:
        amount=a['qualifier']
    else:
        factor,unit=(10**8,'亿') if number>=10**8 else (10**4,'万')
        amount=a['qualifier']+format(number/factor,'g')+unit
    if a['currency']:amount+=dict(CNY='元人民币',USD='美元')[a['currency']]
    parts=[amount]
    for role,key in [('领投','leadInvestors'),('投资方','otherInvestors')]:
        if a[key]:
            parts.append(role+' '+'、'.join(a[key]))
    return ' · '.join(parts)

def evidence(entries):
    facts=[]
    for x in entries:
        if x['kind']!='项目':
            continue
        title=x['n']
        names=[title,title.removeprefix('Apache ')]
        if x.get('biz'):
            path,org,note,*urls=x['biz']
            names.extend([org,*[t for t in org.split() if t.lower() not in ('data','tech','cloud')]])
            tag='后来成立公司 创业' if path=='项目先行' else ''
            facts.append([names,' '.join([title,org,'商业化',path,tag,note,*urls[:2]])])
        for org,stage,date,url,detail,month,investors,leaders,reported,stages in x.get('fund',[]):
            time='披露 '+date if date else ('记录月份 '+reported if reported else '完成 '+month if month else '公告日期待核')
            facts.append([names+[org]+investors,' '.join([title,org,'融资',stage,time,detail,'项目起源待复核' if x.get('pending') else '',url])])
        for who,note,url in x.get('uses',[]):
            facts.append([names+[who],' '.join([title,'应用案例',who,note,url])])
    return facts

def summary(entries):
    biz=[x for x in entries if x.get('biz')]
    funded=[x for x in entries if x.get('fund')]
    first=[x['n']+' → '+x['biz'][1] for x in biz if x['biz'][0]=='项目先行']
    return (f" 商业化路径覆盖 {len(biz)} 个项目。其中项目先行 {len(first)} 个，"
            +'、'.join(first)+f"。{len(funded)} 个项目的关联企业有 {sum(len(x['fund']) for x in funded)} 条融资记录。"
            "日期只精确到月时以原始记录为准。融资主体是企业，未列不代表没有。金额保留限定词，不混加币种或合计轮次。采用案例不能证明付费。")
