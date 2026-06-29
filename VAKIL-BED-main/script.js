document.querySelector('button').addEventListener('click', async () => {
    const inputField = document.querySelector('input');
    const userInput = inputField.value;
    if (!userInput.trim()) return;

    addMessageToChat('User', userInput);
    inputField.value = '';

    try {
        const response = await axios.post('http://127.0.0.1:8000/chat', {
            user_input: userInput
        });

        const botResponse = response.data.response || 'Sorry, I did not understand that.';
        addMessageToChat('Bot', botResponse);
    } catch (error) {
        console.error('Error:', error);
        addMessageToChat('Bot', 'Sorry, there was an error processing your request.');
    }
});

function addMessageToChat(sender, message) {
    const chatBox = document.querySelector('.chat-box');
    const messageElement = document.createElement('div');
    messageElement.textContent = `${sender}: ${message}`;
    chatBox.appendChild(messageElement);
    chatBox.scrollTop = chatBox.scrollHeight;
}
