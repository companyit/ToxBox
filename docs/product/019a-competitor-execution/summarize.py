from pathlib import Path
import json,re,collections,hashlib
root=Path(__file__).parent
matrix=(root.parent/'english-competitor-test-matrix.md').read_text()
rows=[l.strip('|').split('|') for l in matrix.splitlines() if re.match(r'^\|[JC][1-5] ',l)]
assert len(rows)==100
# Status by approved task group; observations are conditional on the actual mode.
P='PASS';F='FAIL';N='NOT VERIFIED';B='BLOCKED';S='NOT SUPPORTED'
data={
'J1':[(F,'格式化后复制得到正确结构，单编辑器替换原文，原文保留条件不满足','J1-format-run.json'),(F,'长整数 9007199254740992，尾零、指数、负零规范化；拆分及额外模式未完成','J1-format-run.json'),(N,'字符串 00123 保留，非法前导零输入原样返回，拒绝状态不明确','J1-format-run.json'),(P,'null、空串、缺失均保留','J1-format-run.json'),(F,'重复键后值覆盖，未证实明确拒绝','J1-format-run.json'),(P,'Unicode 语义和嵌套保持','J1-format-run.json'),(N,'非法输入原样返回，定位未读到','J1-format-run.json'),(N,'复制取得正确文本；独立编辑器匹配及下载未确认','J1-format-run.json')],
'J2':[(P,'格式化正确，输入和输出独立','J2-format-run.json'),(F,'默认 9007199254740993→9007199254740992，1.2300→1.23，1e3→1000，-0→0；四个拆分同样观察','J2-0-run.json'),(P,'字符串前导零保留；非法 JSON 前导零被拒','J2-0-run.json'),(P,'null、空串、缺失保持','J2-0-run.json'),(F,'重复键后值覆盖','J2-0-run.json'),(P,'嵌套和 Unicode 解码值相同，转义写法变化','J2-0-run.json'),(N,'三非法样本拒绝并报告行号和插入符；列基数/UTF-16 未确认','J2-0-run.json'),(P,'J01 实际选择复制及下载，UTF-8 原文均匹配','J2-delivery.json')],
'J4':[(N,'J01 Minify 后内容与原本已压缩的输入一致，验证状态有效；Format 独立输出未观察到','J4-0-run.json'),(P,'J02 及四个拆分压缩后词元均保持，长整数警告；独立格式化输出待验证','J4-0-run.json'),(P,'字符串保留，非法数字前导零报告错误','J4-0-run.json'),(P,'null、空串、缺失保持','J4-0-run.json'),(F,'保留重复键并给 lint warning，严格拒绝目标未满足','J4-0-run.json'),(P,'嵌套和 Unicode 词元保持','J4-0-run.json'),(P,'J07a 第1行6列、J07b 第3行8列、J07c 第1行6列错误反馈；复杂 Unicode 坐标未测','J4-0-run.json'),(P,'J01 复制及下载字节匹配','J4-delivery.json')],
'J5':[(P,'格式化结果正确、两编辑器独立','J5-format-run.json'),(F,'默认模式长整数舍入，四个子样本规范化；Big Num 选中后组合样本四词元精确保留，替代模式为 PASS','J5-format-run.json;J5-0-run.json'),(N,'字符串保留；非法前导零后旧结果仍可见，拒绝反馈未抓取','J5-0-run.json'),(P,'null、空串、缺失保持','J5-0-run.json'),(F,'默认后值覆盖；Big Num 重复键分支未确认','J5-0-run.json'),(P,'嵌套及 Unicode 解码语义一致','J5-0-run.json'),(F,'J07a–c 仍展示上次 J06 输出，未捕获可靠诊断；旧结果清除目标未达成','J5-0-run.json'),(P,'J01 复制及下载语义/字节一致','J5-delivery.json')],
'C1':[(F,'默认 C01 的 00123 推断为数字123，note正确','C1-0-run.json'),(F,'C02 部分列转为数字并规范化；C04 长整数舍入','C1-0-run.json;C1-1-run.json'),(F,'C01 前导零丢失，C02 ID列保留字符串','C1-0-run.json'),(F,'null 文本转 null，C04 null/空串/缺失均空，长整数舍入','C1-0-run.json;C1-1-run.json'),(F,'重复表头生成数组（界面说明该行为），反向重复键后值覆盖','C1-0-run.json;C1-1-run.json'),(F,'嵌套列 user/code，长整数舍入、null 变空；不要求列分隔符一致但值丢失','C1-1-run.json'),(F,'C07b 未闭合引号仍转换、C07c 新增 FIELD3；严格拒绝目标不满足','C1-0-run.json'),(F,'实际复制匹配；下载 UTF-8 内容一致至换行归一化，但默认 CRLF 与编辑器 LF 的字节不符；不是数据内容损坏','C1-0-run.json;C1-0-paste-run.json;C1-1-run.json')],
'C2':[(P,'C01 对象数组与字符串 ID 正确，复制与文件一致','C2-0-run.json'),(F,'C02 值列数值化，C04 长整数舍入','C2-0-paste-run.json;C2-1-paste-run.json'),(P,'C01/C02 ID前导零保持','C2-0-paste-run.json'),(F,'C03 字面 null 转 null；C04 可用引号区分空串和缺失但长整数舍入','C2-0-paste-run.json;C2-1-paste-run.json'),(F,'重复表头自动改 id__1，JSON 重复键后值覆盖','C2-0-paste-run.json;C2-1-paste-run.json'),(F,'嵌套对象作为 JSON 文本但长整数舍入，未测独立展开选项','C2-1-paste-run.json'),(F,'C07b 接受未闭合引号、C07c 丢弃额外列；严格拒绝目标失败','C2-0-paste-run.json'),(P,'C01 输出复制与正常下载同字节；独立编辑器未直接读取','C2-0-run.json')],
'C3':[(P,'实际粘贴后正确对象数组；首轮 fill 空表结果保留','C3-0-paste-run.json'),(F,'C02 字符串词元全部保持；C04 反向长整数舍入','C3-0-paste-run.json;C3-1-paste-run.json'),(P,'C01/C02 前导零保留','C3-0-paste-run.json'),(P,'C03 空串/字面null保持；C04 CSV null 文本、空与缺失合并符合参考语义，长整数失败另计','C3-0-paste-run.json;C3-1-paste-run.json'),(F,'重复表头后值覆盖；JSON 重复键后值覆盖','C3-0-paste-run.json;C3-1-paste-run.json'),(F,'反向对象成为 [object Object]，长整数舍入','C3-1-paste-run.json'),(F,'C07b 旧输出残留，C07c 额外空名列；严格诊断目标失败','C3-0-paste-run.json'),(N,'正确 C01 输出的复制匹配；下载与当前结果匹配但该次自动粘贴得到空表，正确样本下载待证实','C3-0-paste-run.json;C3-delivery.json')],
'C4':[(F,'关闭公开促销弹窗后正常转换，但 00123→123','C4-close-run.json'),(F,'正反长整数舍入、前导零及负零变化','C4-close-run.json'),(F,'00123→123','C4-close-run.json'),(F,'C03 literal null 保留但ID类型改变；反向 null/缺失空值合并','C4-close-run.json'),(F,'重复表头、重复 JSON 键均后值覆盖','C4-close-run.json'),(F,'对象作为 JSON 文本，长整数舍入','C4-close-run.json'),(F,'C07c 额外 field3；C07b 原样返回但诊断未抓取','C4-close-run.json'),(S,'复制实际匹配；两个单输入框工具只见 Convert 和 Copy，无下载功能入口','C4-close-run.json;C4-visibility.png')],
'C5':[(N,'默认 Employees/Employee 包装，值正确；定制空根行名或纯数组未验','C5-0-run.json;C5-targeted.json'),(N,'CSV 正向四种数字词元与长 ID 全部保持；反向入口未在080确认，未测','C5-0-run.json'),(P,'CSV前导零保留','C5-0-run.json'),(N,'CSV空字段和字面null正确；反向未测','C5-0-run.json'),(F,'重复表头后值覆盖；反向重复 JSON 键未测','C5-0-run.json'),(N,'反向未测','C5-0-probe.json'),(F,'C05 逗号引号多行拆错；C07b 接受未闭合引号、C07c 丢额外列','C5-0-run.json'),(N,'下载内容及摘要一致；选区复制未获得可靠编辑器文本','C5-delivery.json')]
}
# Network records provide scoped observations, not proof of absence.
nets={}
for file in root.glob('*network.json'):
 id=file.name[:2]; a=json.loads(file.read_text()); row=nets.setdefault(id,[0,0,0,[]]);row[0]+=len(a);row[1]+=sum(bool(x.get('marker')) for x in a);row[2]+=sum(x.get('payload')=='UNKNOWN' for x in a);row[3].append(file.name)
summary=[]
for id in ['J1','J2','J3','J4','J5','C1','C2','C3','C4','C5']:
 source=[r for r in rows if r[0].startswith(id+' ')]
 name=source[0][0]
 if id=='J3': final=[(B,'公开页返回 HTTP 403 / Cloudflare，停止该对象','J3-0-probe.json')]*10
 else:
  n=nets[id]; final=data[id]+[(B,'无可用真实 iPhone/Android，桌面视口不计真机',id+'-0-probe.json'),(N,f'观测 {n[0]} 条请求或帧，{n[1]} 条合成标记命中，{n[2]} 条显式未知载荷；匹配器/覆盖局限仍在', ';'.join(n[3]))]
 assert len(final)==10
 out=f'# {name} · 019A 执行记录\n\n2026-12-24，Chrome 159.0.8154.113，macOS 27.0 (26A428)，1440×900，独立浏览器上下文。移动真机 BLOCKED。样本及参考来源为 [081 矩阵](../english-competitor-test-matrix.md)，原始样本未改写。\n\n|任务|输入编号|状态|实测观察|证据 ID（相对文件）|\n|---|---|---|---|---|\n'
 for r,(state,detail,refs) in zip(source,final):
  files=refs.split(';');assert all((root/f).exists() for f in files)
  links=' · '.join(f'[{f}]({f})' for f in files)
  out+=f'|{r[1]}|{r[2]}|{state}|{detail.replace("|","/")}|{links}|\n'
  summary.append((id,r[1],state,detail,refs))
 screenshots=sorted(root.glob(id+'*.png'))
 out+='\n## 截图及原始证据索引\n\n'
 for f in screenshots:out+=f'- [{f.name}]({f.name})\n'
 for f in sorted(root.glob(id+'*.json')):out+=f'- [{f.name}]({f.name})\n'
 out+='\n## FAIL / BLOCKED\n\n'
 for r,(state,detail,refs) in zip(source,final):
  if state in {F,B}:out+=f'- {state} · {r[1]} · {detail}\n'
 (root/(id+'-report.md')).write_text(out)
counts=collections.Counter(r[2] for r in summary)
print(counts)
with (root/'comparison.md').open('w') as f:
 f.write('# 019A · 十竞品横向对照\n\nChrome 159.0.8154.113/macOS 27.0，2026-12-24。按 081 十项任务组独立判定。实际默认模式与可选模式分开解释，严格任务不符与产品宣称违规分开。\n\n|竞品|'+ '|'.join(r[1] for r in rows[:10])+'|\n|---|'+'---|'*10+'\n')
 for id in ['J1','J2','J3','J4','J5','C1','C2','C3','C4','C5']:
  f.write(f'|[{id}]({id}-report.md)|'+'|'.join(r[2] for r in summary if r[0]==id)+'|\n')
 f.write('\n100 个任务组汇总为 '+ '、'.join(f'{k} {v}' for k,v in sorted(counts.items()))+'。FAIL 包含默认模式未满足保真约定，不能据此推断所有模式都失败。J5 Big Num 已实测成功保留组合词元。J3 HTTP403 完整阻塞。\n')
(root/'matrix-results.json').write_text(json.dumps([dict(product=i,task=t,status=s,observation=d,evidence=r.split(';')) for i,t,s,d,r in summary],ensure_ascii=False,indent=2)+'\n')
