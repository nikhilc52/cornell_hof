import dataJson from './data.json' with { type: 'json' };
const table = document.getElementById('table') as HTMLTableElement
const tableBody = document.getElementById('table-body') as HTMLTableElement
const xaxis = document.getElementById('xaxis') as HTMLTableRowElement
const tooltip = document.getElementById('tooltip')!
const header = document.getElementById('tooltip-header')!

const colorMap: Map<string, string> = new Map([
    ['', '#ffffff'],
    ['1', '#fbeae7'],
    ['2', '#f5d5d0'],
    ['3', '#f0c0b9'],
    ['4', '#e9aba3'],
    ['5', '#e2968d'],
    ['6', '#da8177'],
    ['7', '#d16c61'],
    ['8', '#c8554b'],
    ['9', '#be3c34'],
    ['10', '#b31b1b']
])

type athlete = {
    img: string;
    link: string;
    first: string;
    last: string;
    inductee_year: string;
    sports: string;
    class_of: string;
    bio: string;
    olympian: string;
    n_sports: string;
    wait: string;
    genderless_sports: string;
    gender: string;
    race: string;
    donor: string;
}

type square = {
    athletes: athlete[];
}

const inductedYear = new Set<number>
const classOf = new Set<number>
// inductee year -> (class of, square)
const matrix = new Map<number, Map<number, square>>();

function parseID(id: string) {
    return [Number(id.slice(2, 6)), Number(id.slice(8))]
}

for (var i = 1978; i < 2027; i++) {
    matrix.set(i, new Map)
    for (var j = 1877; j < 2017; j++) {
        matrix.get(i)?.set(j, { athletes: [] })
        classOf.add(j)
    }
    inductedYear.add(i)
}

for (const e of dataJson.values()) {
    if (e.class_of === "") { continue }
    const currSquare = matrix.get(Number(e.inductee_year))!.get(Number(e.class_of))!;
    currSquare.athletes.push(e)
}

for (const year of [...classOf].sort((a, b) => b - a)) {
    const cell = xaxis.insertCell()
    cell.innerHTML = (year % 100).toString().padStart(2, '0')
    cell.id = 'cO' + year.toString()
}

for (const iY of [...inductedYear].sort((a, b) => b - a)) {
    const row = table.insertRow()
    const label = row.insertCell()
    label.innerHTML = (iY % 100).toString().padStart(2, '0')
    label.id = 'iY' + iY.toString()
    for (const cO of [...classOf].sort((a, b) => b - a)) {
        const cell = row.insertCell()
        cell.innerHTML = matrix.get(iY)!.get(cO)!.athletes.length > 0 ? matrix.get(iY)!.get(cO)!.athletes.length.toString() : '';
        cell.id = 'iY' + iY.toString() + 'cO' + cO.toString();
        cell.className = 'iY' + iY.toString() + ' cO' + cO.toString();
    }
}

for (const row of tableBody.children) {
    if (row.id === 'xaxis') { continue; }
    for (const cell of row.children) {
        if (cell.id.length === 6) { continue; }
        (cell as HTMLElement).style.backgroundColor = (parseID(cell.id)[1] > parseID(cell.id)[0]) ? 'black' : 'white';
    }
}

function reset() {
    filteredMatrix = structuredClone(matrix)
}

let filteredMatrix = structuredClone(matrix);
function filter(predicate: ((v: athlete) => boolean)) {
    for (const row of tableBody.children) {
        if (row.id === 'xaxis') { continue; }
        for (const cell of row.children) {
            if (cell.id.length === 6) { continue; }
            const sq = filteredMatrix.get(parseID(cell.id)[0])!.get(parseID(cell.id)[1])!;
            sq.athletes = sq.athletes.filter(predicate);
            cell.innerHTML = (sq.athletes.length > 0) ? sq.athletes.length.toString() : '';
            (cell as HTMLElement).style.cursor = (sq.athletes.length > 0) ? 'pointer' : 'auto';
        }
    }
}

function applyGradient() {
    for (const row of tableBody.children) {
        if (row.id === 'xaxis') { continue; }
        for (const cell of row.children) {
            if (cell.id.length === 6) { continue; }
            (cell as HTMLElement).style.backgroundColor = (parseID(cell.id)[1] > parseID(cell.id)[0]) ? 'black' : colorMap.get(cell.innerHTML)!;
        }
    }
}

function setTooltips() {
    for (const row of tableBody.children) {
        if (row.id === 'xaxis') { continue; }
        for (const cell of row.children) {
            if ((parseID(cell.id)[1] > parseID(cell.id)[0])) { continue };
            if (cell.id.length === 6) { continue; }
            cell.addEventListener('mouseenter', _ => reveal(parseID(cell.id)[0].toString(), parseID(cell.id)[1].toString()))
            cell.addEventListener('mouseleave', _ => hide(parseID(cell.id)[0].toString(), parseID(cell.id)[1].toString()))
            cell.addEventListener('click', e => description(e, parseID(cell.id)[0], parseID(cell.id)[1]))
        }
    }
}

function reveal(iY: string, cO: string) {
    document.getElementById('iY' + iY)!.style.background = '#FDD10A'
    document.getElementById('iY' + iY)!.style.fontWeight = '600'
    document.getElementById('cO' + cO)!.style.background = '#FDD10A'
    document.getElementById('cO' + cO)!.style.fontWeight = '600'
    for (const elem of document.getElementsByClassName('cO' + cO)) {
        if (elem.innerHTML === '' && (parseID(elem.id)[1] <= parseID(elem.id)[0])) {
            (elem as HTMLElement).style.background = '#f2f2f2'
        }
    }
    for (const elem of document.getElementsByClassName('iY' + iY)) {
        if (elem.innerHTML === '' && (parseID(elem.id)[1] <= parseID(elem.id)[0])) {
            (elem as HTMLElement).style.background = '#f2f2f2'
        }
    }
}

function hide(iY: string, cO: string) {
    document.getElementById('iY' + iY)!.style.background = 'white'
    document.getElementById('iY' + iY)!.style.fontWeight = '400'
    document.getElementById('cO' + cO)!.style.background = 'white'
    document.getElementById('cO' + cO)!.style.fontWeight = '400'
    for (const elem of document.getElementsByClassName('cO' + cO)) {
        if (elem.innerHTML === '' && (parseID(elem.id)[1] <= parseID(elem.id)[0])) {
            (elem as HTMLElement).style.background = 'white'
        }
    }
    for (const elem of document.getElementsByClassName('iY' + iY)) {
        if (elem.innerHTML === '' && (parseID(elem.id)[1] <= parseID(elem.id)[0])) {
            (elem as HTMLElement).style.background = 'white'
        }
    }
}

function description(e: Event, iY: number, cO: number) {
    if (filteredMatrix.get(iY)!.get(cO)!.athletes.length === 0) { tooltip.style.visibility = 'hidden'; return; }
    header.innerHTML = 'Class of ' + cO + ' | Inducted in ' + iY + ':';
    const prev = document.getElementsByClassName('tooltip-athletes')
    while (prev.length > 0) {
        prev[0].remove()
    }
    for (const a of filteredMatrix.get(iY)!.get(cO)!.athletes) {
        const div = document.createElement('div')
        div.className = 'tooltip-athletes'
        div.innerHTML = `<a href=${a.link} target='_blank'>` + a.first + ' ' + a.last + '</a> (' + a.sports + ')'
        tooltip.append(div)
    }
    if ((e as MouseEvent).pageX + tooltip.offsetWidth > window.innerWidth) {
        tooltip.style.left = (e as MouseEvent).pageX - tooltip.offsetWidth + 'px'
    }
    else {
        tooltip.style.left = (e as MouseEvent).pageX + 'px'
    }
    tooltip.style.top = (e as MouseEvent).pageY + 'px'
    tooltip.style.visibility = 'visible'
}

const close = document.getElementById('close')!
close.addEventListener('click', _ => tooltip.style.visibility = 'hidden')

const spo = document.getElementById('sport')! as HTMLSelectElement
const man = document.getElementById('Man')! as HTMLInputElement
const woman = document.getElementById('Woman')! as HTMLInputElement
const don = document.getElementById('donor')! as HTMLInputElement
const ndon = document.getElementById('non-donor')! as HTMLInputElement

[spo, man, woman, don, ndon].forEach(elem => elem.addEventListener('change', _ => {
    reset()
    spo.value === 'All' ? filter(_ => true) : filter(a => a.genderless_sports.includes(spo.value))
    filter(a => a.gender.includes(man.checked ? 'Man' : 'x') || a.gender.includes(woman.checked ? 'Woman' : 'x'))
    filter(a => a.donor === (don.checked ? 'TRUE' : 'x') || a.donor === (ndon.checked ? 'FALSE' : 'x'))
    applyGradient()
}))


filter(_ => true)
setTooltips()
applyGradient()
