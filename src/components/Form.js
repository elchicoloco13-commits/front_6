import {useState} from "react";

function Form () {

    const [ime, setIme] = useState("John");
    return (
        <div>

            <h3>Kako se zoveš?</h3>
            <input 
                type="text"
                value={ime}
            onChange={(event) => setIme(event.target.value)}
            />

            <h1>Pozdrav, {ime}!</h1>
        { 
            /* {ime && <h1>Pozdrav, {ime}!</h1>}
            - prikazuje se samo ako je ime unešeno, tj ako je "True"
       */}

        </div>
    )
}

export default Form;