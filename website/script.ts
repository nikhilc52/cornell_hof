import dataJson from './data.json' with { type: 'json' };

// get core elements
const table = document.getElementById('table') as HTMLTableElement
const tableBody = document.getElementById('table-body') as HTMLTableElement
const xaxis = document.getElementById('xaxis') as HTMLTableRowElement
const tooltip = document.getElementById('tooltip')!
const header = document.getElementById('tooltip-header')!

// color scale in accordance with the legend gradient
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

// use a reference type to edit pointer to athlete array for filtering
type square = {
    athletes: athlete[];
}

const inductedYear = new Set<number>
const classOf = new Set<number>
// inductee year -> (class of, athlete[])
const matrix = new Map<number, Map<number, square>>();

// parses a table cell into "inducted in" and "class of" numbers
function parseID(id: string) {
    return [Number(id.slice(2, 6)), Number(id.slice(8))]
}

// set the matrix with empty arrays everywhere
for (var i = 1978; i < 2027; i++) {
    matrix.set(i, new Map)
    for (var j = 1877; j < 2017; j++) {
        matrix.get(i)!.set(j, { athletes: [] })
        classOf.add(j)
    }
    inductedYear.add(i)
}

// add athletes to matrix
for (const e of dataJson.values()) {
    // dont add non cornell grads
    if (e.class_of === "") { continue }
    const currSquare = matrix.get(Number(e.inductee_year))!.get(Number(e.class_of))!;
    currSquare.athletes.push(e)
}

// go through each class of, in descending order
for (const year of [...classOf].sort((a, b) => b - a)) {
    // insert a cell in the xaxis row, with corresponding id and text
    const cell = xaxis.insertCell()
    cell.innerHTML = (year % 100).toString().padStart(2, '0')
    cell.id = 'cO' + year.toString()
}

// go through each inducted year, in descending order
for (const iY of [...inductedYear].sort((a, b) => b - a)) {
    // insert a row and a leading cell with the row label
    const row = table.insertRow()
    const label = row.insertCell()
    label.innerHTML = (iY % 100).toString().padStart(2, '0')
    label.id = 'iY' + iY.toString()
    // for each class of, insert a cell with an id and a class name
    for (const cO of [...classOf].sort((a, b) => b - a)) {
        const cell = row.insertCell()
        cell.id = 'iY' + iY.toString() + 'cO' + cO.toString();
        cell.className = 'iY' + iY.toString() + ' cO' + cO.toString();
    }
}

// for each row in the table
for (const row of tableBody.children) {
    // outside of the xaxis
    if (row.id === 'xaxis') { continue; }
    // for every cell in that row
    for (const cell of row.children) {
        // if the cell id is length 6, then its a axis label
        if (cell.id.length === 6) { continue; }
        // otherwise, make the background color black if combo not possible
        (cell as HTMLElement).style.backgroundColor = (parseID(cell.id)[1] > parseID(cell.id)[0]) ? 'black' : 'white';
    }
}

// filtered matrix stores the state of the chart
let filteredMatrix = structuredClone(matrix);
// reset helper which clones the original matrix to reset the chart
function reset() {
    filteredMatrix = structuredClone(matrix)
}

// filter based on a predicate on athletes
function filter(predicate: ((v: athlete) => boolean)) {
    for (const row of tableBody.children) {
        if (row.id === 'xaxis') { continue; }
        for (const cell of row.children) {
            // if the cell id is length 6, then its a axis label
            if (cell.id.length === 6) { continue; }
            // get the filtered athletes in each square
            const sq = filteredMatrix.get(parseID(cell.id)[0])!.get(parseID(cell.id)[1])!;
            // filter them, and update the filteredMatrix
            sq.athletes = sq.athletes.filter(predicate);
            // set the cell styles accordingly
            cell.innerHTML = (sq.athletes.length > 0) ? sq.athletes.length.toString() : '';
            // add contrast with text/background color
            if (sq.athletes.length >= 7) {
                (cell as HTMLElement).style.color = 'white'
            }
            (cell as HTMLElement).style.cursor = (sq.athletes.length > 0) ? 'pointer' : 'auto';
        }
    }
}

// apply the color scale to the table
function applyGradient() {
    for (const row of tableBody.children) {
        if (row.id === 'xaxis') { continue; }
        for (const cell of row.children) {
            if (cell.id.length === 6) { continue; }
            (cell as HTMLElement).style.backgroundColor = (parseID(cell.id)[1] > parseID(cell.id)[0]) ? 'black' : colorMap.get(cell.innerHTML)!;
        }
    }
}

// add tooltip listeners to data cells
function setTooltips() {
    for (const row of tableBody.children) {
        if (row.id === 'xaxis') { continue; }
        for (const cell of row.children) {
            if ((parseID(cell.id)[1] > parseID(cell.id)[0])) { continue };
            if (cell.id.length === 6) { continue; }
            // add listeners based on entering/leaving/clicking
            cell.addEventListener('mouseenter', _ => reveal(parseID(cell.id)[0].toString(), parseID(cell.id)[1].toString()))
            cell.addEventListener('mouseleave', _ => hide(parseID(cell.id)[0].toString(), parseID(cell.id)[1].toString()))
            cell.addEventListener('click', e => description(e, parseID(cell.id)[0], parseID(cell.id)[1]))
        }
    }
}

// reveals the particular inducted year / class of
function reveal(iY: string, cO: string) {
    // change labels appropriately
    document.getElementById('iY' + iY)!.style.background = '#FDD10A'
    document.getElementById('iY' + iY)!.style.fontWeight = '600'
    document.getElementById('cO' + cO)!.style.background = '#FDD10A'
    document.getElementById('cO' + cO)!.style.fontWeight = '600'
    // for all the items in the column, if they are empty and non-blacked out
    for (const elem of document.getElementsByClassName('cO' + cO)) {
        if (elem.innerHTML === '' && (parseID(elem.id)[1] <= parseID(elem.id)[0])) {
            (elem as HTMLElement).style.background = '#f2f2f2'
        }
    }
    // for all the items in the row, if they are empty and non-blacked out
    for (const elem of document.getElementsByClassName('iY' + iY)) {
        if (elem.innerHTML === '' && (parseID(elem.id)[1] <= parseID(elem.id)[0])) {
            (elem as HTMLElement).style.background = '#f2f2f2'
        }
    }
}

// hide the particular inducted year / class of (opposite of above)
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

// show the description tooltip for a click event
function description(e: Event, iY: number, cO: number) {
    // if clicking on an empty square, hide and return
    if (filteredMatrix.get(iY)!.get(cO)!.athletes.length === 0) { tooltip.style.visibility = 'hidden'; return; }
    header.innerHTML = 'Class of ' + cO + ' | Inducted in ' + iY + ':';
    // remove previous athletes
    const prev = document.getElementsByClassName('tooltip-athletes')
    while (prev.length > 0) {
        prev[0].remove()
    }
    // for each of the currently filtered athletes
    for (const a of filteredMatrix.get(iY)!.get(cO)!.athletes) {
        // make a div with the appropriate class and append it to the tooltip container
        const div = document.createElement('div')
        div.className = 'tooltip-athletes'
        div.innerHTML = `<a href=${a.link} target='_blank'>` + a.first + ' ' + a.last + '</a> (' + a.sports + ')'
        tooltip.append(div)
    }
    // if the tooltip will overflow off the screen, then place it to the left
    if ((e as MouseEvent).pageX + tooltip.offsetWidth > window.innerWidth) {
        // if the tooltip will overflow off to the right as well, then place it in the middle
        if ((e as MouseEvent).pageX - tooltip.offsetWidth < 0) {
            tooltip.style.left = (e as MouseEvent).pageX - (tooltip.offsetWidth / 2) + 'px'
        }
        // otherwise place it to the right
        else {
            tooltip.style.left = (e as MouseEvent).pageX - tooltip.offsetWidth + 'px'
        }
    }
    // or just place it normally
    else {
        tooltip.style.left = (e as MouseEvent).pageX + 'px'
    }
    tooltip.style.top = (e as MouseEvent).pageY + 'px'
    tooltip.style.visibility = 'visible'
}

// close button should hide the tooltip
const close = document.getElementById('close')!
close.addEventListener('click', _ => tooltip.style.visibility = 'hidden')
window.addEventListener('resize', _ => tooltip.style.visibility = 'hidden')

// get all the filter elements
const spo = document.getElementById('sport')! as HTMLSelectElement
const man = document.getElementById('man')! as HTMLInputElement
const woman = document.getElementById('woman')! as HTMLInputElement
const don = document.getElementById('donor')! as HTMLInputElement
const ndon = document.getElementById('non-donor')! as HTMLInputElement

// if each filter element changes
[spo, man, woman, don, ndon].forEach(elem => elem.addEventListener('change', _ => {
    // reset the filteredMatrix
    reset()
    // then apply the filter to sport
    spo.value === 'All' ? filter(_ => true) : filter(a => a.genderless_sports.includes(spo.value))
    // and apply the filter to gender/donor (condition on 'x' will be false if that box is unchecked)
    filter(a => a.gender.includes(man.checked ? 'Man' : 'x') || a.gender.includes(woman.checked ? 'Woman' : 'x'))
    filter(a => a.donor === (don.checked ? 'TRUE' : 'x') || a.donor === (ndon.checked ? 'FALSE' : 'x'))
    // apply the color gradient
    applyGradient()
}))

reset()
// filter to update text to show all
filter(_ => true)
setTooltips()
applyGradient()