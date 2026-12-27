const test=require('node:test')
const assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const fs=require('node:fs')
const path=require('node:path')
for(const [ext,expected] of Object.entries({
  ico:'0f642639fc65fd3c539b462e72ff3028efbed4334af2cf40a2fc8dba0294e7e5',
  icns:'62ecfbf88a1ed32d10fbd51acc4bdda166fec9635208e30f0137d67de0abdfa8'
})){
  test('approved white and coral app icon ('+ext+')',()=>{
    const bytes=fs.readFileSync(path.join(__dirname,'icons','Eduprocess.'+ext))
    assert.equal(createHash('sha256').update(bytes).digest('hex'),expected)
  })
}
