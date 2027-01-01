from pathlib import Path
import sqlite3,json
root=Path(__file__).resolve().parent
g=json.loads((root/'map.json').read_text(encoding='utf-8'))
c=sqlite3.connect((root/('xO-v'+g['version']+'.sqlite')).as_uri()+'?mode=ro',uri=True)
assert c.execute('pragma integrity_check').fetchone()==('ok',)
assert not c.execute('pragma foreign_key_check').fetchall()
for table,key in [('relation','relations'),('metric','observations'),('event','events'),('resource','resources'),('taxonomy','taxonomy')]:
 assert c.execute('select count(*) from '+table).fetchone()[0]==len(g[key])
assert not c.execute("select id from resource except select resource from assignment").fetchall()
assert not c.execute("select entity from event where date(date||case when length(date)=7 then '-01' else '' end) is null").fetchall()
print('各类记录',list(c.execute("select pool,kind,count(*) from entity group by pool,kind")))
print('统计期与样本',list(c.execute("select scope,min(period),max(period),count(distinct entity),count(*) from metric group by scope")))
print('Apache 毕业样本及平均天数',c.execute("""select count(*),round(avg(julianday(b.date)-julianday(a.date))) from event a join event b using(entity) where a.event='进入 Apache 孵化器' and b.event='从 Apache 孵化器毕业'""").fetchone())

# An announcement can combine rounds. A reporting month is not a publication day.
import datetime
funded=set()
for row in g['relations']:
 if row['role']!='融资公告':continue
 if row['currency'] is None:
  assert row['amount'] is None and row['qualifier']=='未披露'
 else:assert row['currency'] in ('USD','CNY')
 if 'reportedMonth' in row:
  assert not row['date'] and not row.get('completedMonth')
  datetime.date.fromisoformat(row['reportedMonth']+'-01')
 if 'stages' in row:assert len(set(row['stages']))>1 and '合计' in row['round']
 assert row['amount'] is not None or row['qualifier']
 assert not set(row['leadInvestors']).intersection(row['otherInvestors'])
 key=(row['party'],row['round'],row['source'])
 assert key not in funded
 funded.add(key)
 if row['date']:
  datetime.date.fromisoformat(row['date'])
  assert any(event['source']==row['source'] and event['entity']==row['entity'] and event['date']==row['date'] for event in g['events'])
for row in g['relations']:
 if row['role']=='商业化' and row.get('founded') and row['path']=='项目先行':
  assert int(str(row.get('openYear') or row.get('publicBy'))[:4]) < int(row['founded'][:4])
print('商业化、融资及应用案例',list(c.execute("""select role,count(*),count(distinct relation.entity) from relation join entity on relation.entity=entity.id where entity.kind='项目' and role in ('商业化','融资公告','应用案例') group by role""")))
