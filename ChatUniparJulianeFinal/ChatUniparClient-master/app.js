var stompClient = null;
var username = null;

function setStatus(text){
    var el = document.getElementById("status");
    if (el) el.textContent = text;
}

function enterChatRoom() {
    username = document.getElementById("username").value.trim();
    if (!username) { alert("Por favor, insira um username."); return; }
    connect();
}

function leaveChatRoom() {
    if (stompClient) {
        var chatMessage = { sender: username, type: "LEAVE" };
        stompClient.send("/app/leaveUser", {}, JSON.stringify(chatMessage));
        stompClient.disconnect(() => {
            setStatus("desconectado");
            stompClient = null;
        });
    }
}

function sendMessage() {
    var messageContent = document.getElementById("messageInput").value.trim();
    if (!messageContent || !stompClient) return;
    var chatMessage = { sender: username, content: messageContent, type: "CHAT" };
    stompClient.send("/app/sendMessage", {}, JSON.stringify(chatMessage));
    document.getElementById("messageInput").value = "";
}

function showMessage(message) {
    var linha = document.createElement("div");
    linha.className = "linha";
    var bolha = document.createElement("div");
    bolha.className = "bolha";
    if (message.type === "JOIN" || message.type === "LEAVE") {
        linha.classList.add("sistema");
        bolha.classList.add("sistema");
        bolha.textContent = message.type === "JOIN"
            ? (message.sender + " entrou no chat!")
            : (message.sender + " saiu do chat!");
    } else {
        if (message.sender === username) {
            linha.classList.add("minha");
            bolha.classList.add("minha");
        }
        bolha.textContent = message.sender + " disse: " + (message.content || "");
    }
    linha.appendChild(bolha);
    var box = document.getElementById("messages");
    box.appendChild(linha);
    box.scrollTop = box.scrollHeight;
}

function connect() {
    setStatus("conectando...");
    var socket = new SockJS('http://localhost:8080/chat-websocket');
    stompClient = Stomp.over(socket);
    stompClient.connect({}, function (frame) {
        setStatus("conectado como " + username);
        stompClient.subscribe("/topic/public", function(messageOutput) {
            showMessage(JSON.parse(messageOutput.body));
        });
        stompClient.send("/app/addUser", {}, JSON.stringify({ sender: username, type: "JOIN" }));
    }, function () {
        setStatus("erro de conexão");
    });
}
