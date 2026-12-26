# AskTab | Local page chat

## Windows setup

1. Extract the ZIP into D:\Namal so Start.cmd is inside D:\Namal\AskTabComplete. Stop your old server with Ctrl+C. Keep Ollama running with qwen2.5:3b installed.
2. Double-click Start.cmd and leave the terminal open. It uses the project or parent .venv if present, otherwise creates one with Python 3.12. It installs the packages from requirements.txt and starts FastAPI locally.
3. Enter chrome://extensions in Chrome. Disable older AskTab or Namal Chat copies. Enable Developer mode, click Load unpacked and select D:\Namal\AskTabComplete\extension. Pin AskTab in the Extensions menu. Do not delete the extracted folder.
4. Open http://127.0.0.1:8000 and click AskTab in the toolbar. Ask "How long do I have to return an item?" Expect 14 days. Follow the delivery link and ask "What does delivery cost?" Expect Rs. 250. Ask about the return deadline here to check that the model recognizes missing information.
5. Visit https://namal.edu.pk/admission-criteria and click AskTab again. Ask a question or click Summarize this page.

Click the toolbar icon again to turn off. The minus button only minimizes. The circular arrow resets chat and reads the text again. On the same origin in the same tab, navigation reloads the panel and resets messages. Activate it separately on other sites or tabs. New questions are independent. Previous messages are displayed for reference only.

## Troubleshooting

- If the launcher fails, open PowerShell in this folder with your environment activated. Run python -m pip install -r requirements.txt then python -m uvicorn server:app --port 8000.
- If the model is missing, run ollama pull qwen2.5:3b. Check ollama list. Stop a running server with Ctrl+C.
- An exclamation badge indicates a restricted page or injection error. Try a regular web page. Refresh existing tabs after reloading the extension.
- Test POST /chat at http://127.0.0.1:8000/docs with {"context":"The door is blue.","question":"What color is the door?"}.

## How it works

The toolbar switch is in extension/worker.js. The panel in extension/widget.js reads the rendered main page using document.body.innerText when opened and refreshes it before each question. It excludes its own panel. Clicking Send or a suggested question sends the page text and question to the local /chat endpoint. In server.py, ChatRequest validates the two strings. ChatPromptTemplate inserts them into the prompt, ChatOllama runs Qwen, and StrOutputParser returns text. The response is JSON with an answer or error field.

Use ordinary HTTP/HTTPS pages and avoid sensitive accounts. Keep the server on localhost and tracing disabled. The app does not save conversations to a database. Browser settings pages, PDF viewers, images and embedded frames are unsupported. No crawling or text splitting. Pages over 60,000 characters are rejected. The model's 16,384-token context can fill sooner. Verify important claims on the page.
