import dataJson from './data.json' with { type: 'json' };

const table = document.getElementById('table') as HTMLTableElement
const tableBody = document.getElementById('table-body') as HTMLTableElement
const xaxis = document.getElementById('xaxis') as HTMLTableRowElement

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
    countBlack: number;
    countDonor: number;
    countWoman: number;
    athletes: athlete[];
}

const inductedYear = new Set<string>
const classOf = new Set<string>
const matrix = new Map<string, Map<string, square>>();

for (var i = 1877; i < 2017; i++) {
    classOf.add(i.toString())
}

for (var i = 1978; i < 2027; i++) {
    inductedYear.add(i.toString())
}

for (const e of dataJson.values()) {
    if (matrix.has(e.inductee_year)) {
        if (matrix.get(e.inductee_year)?.has(e.class_of)) {
            const currSquare = matrix.get(e.inductee_year)?.get(e.class_of)!;
            currSquare.athletes.push(e)
            matrix.get(e.inductee_year)?.set(e.class_of, {
                countBlack: currSquare.countBlack + (e.race === 'Black' ? 1 : 0),
                countDonor: currSquare.countDonor + (e.donor === 'TRUE' ? 1 : 0),
                countWoman: currSquare.countWoman + (e.gender === 'Woman' ? 1 : 0),
                athletes: currSquare.athletes
            })
        }
        else {
            matrix.get(e.inductee_year)?.set(e.class_of, {
                countBlack: (e.race === 'Black' ? 1 : 0),
                countDonor: (e.donor === 'TRUE' ? 1 : 0),
                countWoman: (e.gender === 'Woman' ? 1 : 0),
                athletes: [e]
            })
        }
    }
    else {
        const newVal = new Map<string, square>();
        newVal.set(e.class_of, {
            countBlack: (e.race === 'Black' ? 1 : 0),
            countDonor: (e.donor === 'TRUE' ? 1 : 0),
            countWoman: (e.gender === 'Woman' ? 1 : 0),
            athletes: [e]
        })
        matrix.set(e.inductee_year, newVal);
    }
}

for (const year of [...classOf.entries()].sort()) {
    const cell = xaxis.insertCell()
    cell.innerHTML = year[0].slice(2)
}

for (const iY of [...inductedYear.entries()].sort()) {
    const row = table.insertRow()
    row.innerHTML = iY[0].slice(2)
    for (const cO of [...classOf.entries()].sort()) {
        const cell = row.insertCell()
        cell.innerHTML = matrix.get(iY[0]) === undefined ? '' : (matrix.get(iY[0])!.get(cO[0]) === undefined ? '' :
            (matrix.get(iY[0])!.get(cO[0])!.athletes.length.toString()));
        cell.id = 'iY' + iY[0].toString() + 'cO' + cO[0].toString();
    }
}

function parseID(id: string) {
    return [id.slice(2, 6), id.slice(8)]
}

for (const row of tableBody.children) {
    if (row.id === 'xaxis') { continue; }
    for (const cell of row.children) {
        (cell as HTMLElement).style.backgroundColor = (+parseID(cell.id)[1] > +parseID(cell.id)[0]) ? 'black' : 'white';
        (cell as HTMLElement).style.backgroundColor = (+cell.innerHTML > 0) ? 'green' : 'white';
    }
}
