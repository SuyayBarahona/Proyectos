
const mensaje = document.querySelector("#mensaje")
const form = document.querySelector("#formis")
const password = document.querySelector("#pass");
const email = document.querySelector("#email")

const mensajer = document.querySelector("#mensajer")
const formr = document.querySelector("#formisr")
const passwordr = document.querySelector("#passr");
const emailr = document.querySelector("#emailr")

const cerrar = document.querySelector("#cerrar")

form?.addEventListener("submit",async(e)=>{
    e.preventDefault()
    mensaje.textContent=""
    const np = password.value
    const ne = email.value
    if(!np||!ne||np.trim()===""||ne.trim()===""){
        console.log("error")
        mensaje.textContent="Datos invalidos"
        return
    }
    try{
        const pet = await fetch("http://localhost:3000/login",{
            method:"POST",
            headers:{
                "Content-Type":"application/json"
            },body:JSON.stringify({
                email:ne,
                password:np
            })
        })
        const tep = await pet.json()
        if(!pet.ok){
            mensaje.textContent=tep.error
            return
        }
        const token = tep.token;
        localStorage.setItem("token",token)
        window.location.replace("index.html")
    }catch(error){
        mensaje.textContent="Error"
        console.log(error)
    }
})

formr?.addEventListener("submit",async(e)=>{
    e.preventDefault()
    mensajer.textContent=""
    const np = passwordr.value
    const ne = emailr.value
    if(!np||!ne||np.trim()===""||ne.trim()===""){
        console.log("error")
        mensajer.textContent="Datos invalidos"
        return
    }
    try{
        const pet = await fetch("http://localhost:3000/register",{
            method:"POST",
            headers:{
                "Content-Type":"application/json"
            },
            body:JSON.stringify({
                email:ne,
                password:np
            })
        })
        const mensaje = await pet.json()
        if(!pet.ok){
            mensajer.textContent = mensaje.error
            return
        }
        const pes = await fetch("http://localhost:3000/login",{
            method:"POST",
            headers:{
                "Content-Type":"application/json"
            },body:JSON.stringify({
                email:ne,
                password:np
            })
        })
        const mensaje2 = await pes.json()
        if(!pes.ok){
            mensajer.textContent=mensaje2.error
            return
        }
        const token = mensaje2.token;
        localStorage.setItem("token",token)
        window.location.replace("index.html")
    }catch(error){
        mensajer.textContent="error"
        console.log(error)
    }
})

