const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors({ origin: "http://127.0.0.1:5500" }));
app.use(express.json());

const pool = require("./db");


app.post("/newtask",autenticar,async(req,res)=>{
    const {nombre,descripcion,prioridad} = req.body;
    const id = req.userId
    try{
        if(!nombre||!descripcion||!prioridad||nombre.trim()===""||descripcion.trim()===""){
            return res.status(400).json({
                error:"datos invalidos"
            })
        }
        const pet = await pool.query("INSERT INTO tareas (nombre,descripcion,prioridad,user_id) VALUES($1,$2,$3,$4) RETURNING nombre,descripcion,estado,prioridad;",[nombre,descripcion,prioridad,id] )
        res.status(200).json({
            mensaje:"tarea creada correctamente",
            tarea:pet.rows[0]
        })
    }catch(error){
        return res.status(500).json({
            error:"error creando la tarea"
        })
    }
})

app.get("/tareas",autenticar,async(req,res)=>{
    const id = req.userId;
    try{
        const pet = await pool.query("SELECT * FROM tareas WHERE user_id=$1 ORDER BY id DESC",[id]);
        res.json(pet.rows)
    }catch(error){
        return res.status(500).json({
            error:"error"
        })
    }
})

app.put("/editar/:id",autenticar,async(req,res)=>{
    const {nombre,descripcion,prioridad} = req.body;
    const id = req.params.id
    const uid = req.userId
    if(!nombre||!descripcion||!prioridad||nombre.trim()===""||descripcion.trim()===""){
        return res.status(400).json({
            error:"datos invalidos"
        })
    }
    try{
        const pet = await pool.query("UPDATE tareas SET nombre=$1,descripcion=$2,prioridad=$3 WHERE id=$4 AND user_id=$5 RETURNING *",[nombre,descripcion,prioridad,id,uid])
        if(pet.rowCount===0){
            return res.status(404).json({
                error:"no se encontro la tarea"
            })
        }
        return res.status(200).json(pet.rows[0])
    }catch(error){
        return res.status(500).json({
            error:"error"
        })
    }
})

app.put("/estado/:id",autenticar,async(req,res)=>{
    const id = req.params.id;
    const uid = req.userId
    const {estado} = req.body;
    try{
        const pet= await pool.query("UPDATE tareas SET estado=$1 WHERE id=$2 AND user_id=$3 RETURNING estado",[estado,id,uid])
        if(pet.rowCount===0){
            return res.status(404).json({
                error:"no se encontro la tarea"
            })
        }
        return res.status(200).json(pet.rows[0])
    }catch(error){
        return res.status(500).json({
            error:"error"
        })
    }
})

app.delete("/borrar/:id",autenticar,async(req,res)=>{
    const id = req.params.id;
    const uid = req.userId;
    try{
        const pet = await pool.query("DELETE FROM tareas WHERE id=$1 AND user_id=$2",[id,uid])
        if(pet.rowCount===0){
            return res.status(404).json({
                mensaje:"no se encontro la tarea"
            })
        }
        return res.status(200).json({
            mensaje:"eliminado"
        })
    }catch(error){
        return res.status(500).json({
            error:"error"
        })
    }
})

app.post("/register",async(req,res)=>{
    let {email,password} = req.body;
    try{
        if(typeof(email)!=="string"||typeof(password)!=="string"||password.length<8||!email.includes("@")){
            return res.status(400).json({
                error:"error datos"
            })
        }
        email=email.toLowerCase()
        const cpass = await bcrypt.hash(password,10);
        const pet = await pool.query("INSERT INTO usuarios (email,password_hash) VALUES($1,$2) RETURNING email,id;",[email,cpass])
        return res.status(200).json({
            mensaje:"datos ok",
            usuario:pet.rows[0]
        })
    }catch(error){
        if(error.code==="23505"){
            return res.status(409).json({
                error:"email ya registrado"
            })
        }
        console.log(error)
        return res.status(500).json({
            error:"error"
        })
    }
})

app.post("/login",async(req,res)=>{
    let {email, password} = req.body;
    try{
        if(typeof(email)!=="string"||typeof(password)!=="string"||!email.includes("@")){
            return res.status(400).json({
                error:"error datos"
            })
        }
        email=email.toLowerCase()
        const pass = await pool.query("SELECT password_hash,id FROM usuarios WHERE email =$1",[email])
        if(pass.rowCount===0){
            return res.status(401).json({
                error:"datos invalidos"
            })
        }
        const c = await bcrypt.compare(password, pass.rows[0].password_hash);
        if(!c){
            return res.status(401).json({
                error:"datos invalidos"
            })
        }
        const token = jwt.sign({email:email,id:pass.rows[0].id},process.env.JWT_SECRET,{expiresIn:"2h"})
        return res.status(200).json({
            mensaje:"exitoso",
            token:token
        })
    }catch(error){
        console.log(error)
        return res.status(500).json({
            error:"error"
        })
    }
})

function autenticar(req, res, next) {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({ error: "falta el token" });
    }

    try {
        const datos = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = datos.id;
        next()
    } catch (error) {
        res.status(401).json({ error: "token invalido o vencido" });
    }
}


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor funcionando en puerto ${PORT}`);
});