'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const preprocessingExample=require('./preprocessing-example.cjs')
const {missingEvidence}=require('./missing.cjs')

for(const en of [false,true]){
  test('100-row preprocessing example has clean event keys and reproducible practice data '+(en?'EN':'KO'),()=>{
    const csv=preprocessingExample(en)
    assert.equal(csv,preprocessingExample(en))
    assert.ok(csv.startsWith('\uFEFF'))
    const [header,...lines]=csv.trim().split('\r\n')
    const columns=header.split(',').map((name,i)=>({id:'c'+i,name}))
    const rows=lines.map(line=>line.split(','))
    assert.equal(columns.length,8)
    assert.equal(columns[0].name,en?'Case ID':'학번')
    assert.equal(rows.length,100)
    assert.equal(new Set(lines).size,98)
    assert.equal(new Set(rows.map(row=>row[0])).size,20)
    assert.equal(new Set(rows.map(row=>row[1])).size,6)
    for(const row of rows){
      assert.equal(row.length,columns.length)
      assert.match(row[0],/^S\d{3}$/)
      assert.ok(row[1])
      const duration=(Date.parse(row[3]+'Z')-Date.parse(row[2]+'Z'))/60000
      assert.ok(duration>0)
      if(row[4])assert.equal(Number(row[4]),duration)
      assert.equal(new URL(row[7]).hostname,'learn.example')
    }
    assert.ok(rows.some(row=>row[5]==='0'))
    const counts=missingEvidence({columns,rows},{},'worksheet')
    assert.equal(counts.affectedRows,10)
    assert.equal(counts.missingCells,10)
    assert.deepEqual(counts.byColumn.map(c=>[c.id,c.missing]),[['c4',3],['c5',4],['c6',3]])
  })
}
