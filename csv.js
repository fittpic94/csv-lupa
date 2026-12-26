function inspectCSV(source, sep=','){
 const rows=[], issues=[], seen=new Map()
 let row=[], field='', quoted=false, closed=false, line=1, start=1
 const warn=msg=>issues.push('Linia '+start+' · '+msg)
 function finishField(){row.push(field);field='';closed=false}
 function finishRow(){
  finishField()
  if(rows.length===0){
   if(row.some(x=>!x.trim())) warn('Antet incomplet')
   if(new Set(row.map(x=>x.trim())).size!==row.length) warn('Nume de coloane repetate')
  }else{
   if(row.length!==rows[0].length) warn(row.length+' câmpuri în loc de '+rows[0].length)
   if(row.some(x=>!x.trim())) warn('Câmp gol')
   const key=JSON.stringify(row)
   if(seen.has(key)) warn('Duplicat al liniei '+seen.get(key))
   else seen.set(key,start)
  }
  rows.push(row);row=[]
 }
 const s=source.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
 for(let i=0;i<s.length;i++){
  const c=s[i]
  if(quoted){
   if(c==='"'){
    if(s[i+1]==='"'){field+='"';i++}
    else {quoted=false;closed=true}
   }else{field+=c;if(c==='\n')line++}
  }else if(c===sep)finishField()
  else if(c==='\n'){finishRow();start=++line}
  else if(c==='"'&&!field&&!closed)quoted=true
  else{
   if(closed||c==='"')warn('Ghilimele incorecte')
   closed=false;field+=c
  }
 }
 if(quoted)warn('Ghilimele neînchise')
 if(s&&!s.endsWith('\n'))finishRow()
 if(!rows.length)warn('Fișier gol')
 return {rows,issues}
}
if(typeof module!=='undefined')module.exports=inspectCSV
