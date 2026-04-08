const express = require('express');
const http  = require('http');
const webSocket   =  require('ws');
const pool  =require("./db");


const app = express();
const server  = http.createServer(app);

const wss = new webSocket.Server({server});
let clients = [];


wss.on('connection',async(ws)=>{
      console.log('New Client Connected');
      console.log(`client id ${clients.length}`)

      const result  = await pool.query(
          "SELECT * FROM messages ORDER BY created_at ASC"
      )

        ws.send(JSON.stringify({
    type: "init",
    messages: result.rows
  }));
   

      clients.push(ws);

      ws.on('message',  async(data)=>{
          console.log('Recieved' , data.toString());

          const {username,  message} = JSON.parse(data);
          await pool.query(

              "INSERT INTO messages (username, message) VALUES ($1, $2)" ,
              [username, message]
          )

          //boradcast
          clients.forEach(client=>{
              if(client.readyState === webSocket.OPEN) {
                  client.send(JSON.stringify({
                      type :"message",
                      username,
                      message
                  }))
               
              }
          })

      })

      ws.on('close' , () =>{
      console.log('Client disconnected');
      clients = clients.filter(c=>c  !== ws);
})

})

server.listen(5000 ,  ()=>{
      console.log("Server running on port 5000");

})



