const express = require('express');
const http  = require('http');
const webSocket   =  require('ws');


const app = express();
const server  = http.createServer(app);

const wss = new webSocket.Server({server});
let clients = [];


wss.on('connection',(ws)=>{
      console.log('New Client Connected');
      console.log(`client id ${clients.length}`)
   

      clients.push(ws);

      ws.on('message',  (message)=>{
          console.log('Recieved' , message.toString());

          //boradcast
          clients.forEach(client=>{
              if(client.readyState === webSocket.OPEN) {
                  client.send(message.toString());
               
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



