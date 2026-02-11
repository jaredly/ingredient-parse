import fs from 'fs'

const [_, __, ...files] = process.argv
const lines = new Set<string>()
files.forEach(file => {
    fs.readFileSync(file,'utf8').split('\n').forEach(line => {
        line = line.trim()
        if (line) lines.add(line)
    })
})
const sorted:string[]=[]
lines.forEach(l => sorted.push(l))
sorted.sort()
console.log(sorted.join('\n'))
