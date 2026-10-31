

function Proizvod ({ naziv, cijena, opis }) {

    return (
        <div>

            <h1>Naziv: {naziv}!</h1>
            <p>Vrijednost: {cijena}</p>
            <p>Opis: {opis}</p>

        </div>
    )
}

export default Proizvod;