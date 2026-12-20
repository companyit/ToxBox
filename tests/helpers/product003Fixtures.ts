// TASK-PRODUCT-003 合成样本。与差异化验证报告保持一致。
export const csv = {
 C1:'\uFEFFid,big,decimal,exp,blank,note\r\n001,9007199254740993,1.2300,1.20e+03,,"甲,乙\r\n次行""引号"""\r002,00000000000000001,-0,2e-3,,"尾\r行"\n',
 C2:'a,b\n1',
 C3:'a,b\n"unclosed,2',
 C4:'id,id\n001,002',
 C5:'"left,right","a""b"\n',
 C6:'a,b\rc,d\r',
 C7:' ,"  a  ",\uFEFFx',
 C8:'id,\u0000',
 C9:',b\n1,2',
 C10:'a,b\n"x"z,2',
}
export const table = {
 T1:'[{"id":"001","big":9007199254740993,"decimal":1.2300,"exp":1.20e+03,"neg":-0,"blank":"","n":null,"b":false,"obj":{"x":9007199254740993},"arr":[1.2300,{"k":false}],"note":"甲,乙\\r\\n次行"},{"b":"false","id":"002","n":"null","second":"新增","end":""}]',
 T2:'[{"data":{"id":"001","a.b":"literal","a":{"b":9007199254740993},"arr":[1,2],"empty":{}}},{"data":{"id":"002","a":{"b":2},"arr":[]}}]',
 T3:'\uFEFF[\r\n // comment\r\n {"id":"001","num":1.2300,},\r\n]',
 T4:'[\r\n {"id": }\r\n]',
 T5:'[{"a":1,"a":2}]',
 T6:'[["001",""],["002"]]',
 T7:'[]',
 T8:'[{"a\u005cr":1,"a\u005cn":2}]',
 T9:'[{"":"value","id":"001"}]',
 T10:'[["\\r\\n","a"]]',
}
export const json = {
 J1:'{\n  "id":"001","big":9007199254740993,"arr":[1.2300,1.20e+03,-0,false,null,""],"z":{"k":1}\n}',
 J2:'{"fraction":1.234567890123456789,"tail":1.2300,"exp":1.20e+03,"negativeZero":-0,"tiny":1e-400,"2":"b","1":"a","escaped":"\\u0041"}',
 J3:'{\r\n "a":1,\r\n "a":2\r\n}',
 J4:'{"s":"\\uD800"}',
 J5:'{\n "a": }',
 J6:'{"n":1e400}',
 J7:'\uFEFF{"a":1}',
 J8:'{"s":"\\u0000"}',
 J9:'{"n":9007199254740991}',
 J10:'{\n "text":"😀", "a": }',
 J11:'["'+'x'.repeat(99996)+'"]',
 J12:'["'+'x'.repeat(99997)+'"]',
}
