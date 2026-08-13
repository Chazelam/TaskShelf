const categoriesElement = document.getElementById("categories");
const tasksElement = document.getElementById("tasks");


async function loadIndex() {
    const response = await fetch("data/index.json");

    if (!response.ok) {
        throw new Error("Не удалось загрузить структуру сайта");
    }

    return await response.json();
}


function markdownToHtml(text) {
    // Сначала временно сохраняем блоки кода,
    // чтобы их содержимое не обрабатывалось как Markdown.
    const codeBlocks = [];

    text = text.replace(
        /```(?:\w+)?\n([\s\S]*?)```/g,
        (_, code) => {
            const id = codeBlocks.length;

            codeBlocks.push(
                `<pre><code>${escapeHtml(code.trim())}</code></pre>`
            );

            return `@@CODE_BLOCK_${id}@@`;
        }
    );

    // Экранируем HTML в обычном тексте
    text = escapeHtml(text);

    // Inline code
    text = text.replace(
        /`([^`]+)`/g,
        "<code>$1</code>"
    );

    // Bold
    text = text.replace(
        /\*\*([^*]+)\*\*/g,
        "<strong>$1</strong>"
    );

    // Абзацы
    text = text
        .split(/\n\n+/)
        .map(paragraph => {
            return `<p>${paragraph.replace(/\n/g, "<br>")}</p>`;
        })
        .join("");

    // Возвращаем блоки кода
    codeBlocks.forEach((block, index) => {
        text = text.replace(
            `@@CODE_BLOCK_${index}@@`,
            block
        );
    });

    return text;
}


function escapeHtml(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


function createSubject(subject) {

    const element = document.createElement("section");

    element.className = "subject";

    const title = document.createElement("h2");

    title.textContent = subject.title;

    element.appendChild(title);


    const topics = document.createElement("div");

    topics.className = "topics";


    subject.topics.forEach(topic => {

        const button = document.createElement("button");

        button.className = "category";

        button.textContent = topic.title;

        button.addEventListener("click", () => {
            loadTopic(topic);

            document
                .querySelectorAll(".category")
                .forEach(element => {
                    element.classList.remove("active");
                });

            button.classList.add("active");
        });

        topics.appendChild(button);
    });


    element.appendChild(topics);

    return element;
}


function renderSubjects(data) {

    categoriesElement.innerHTML = "";

    data.subjects.forEach(subject => {

        const element = createSubject(subject);

        categoriesElement.appendChild(element);
    });
}


async function loadTopic(topic) {

    tasksElement.innerHTML = "<p>Загрузка...</p>";

    try {

        const response = await fetch(topic.file);

        if (!response.ok) {
            throw new Error(
                `Не удалось загрузить ${topic.file}`
            );
        }

        const data = await response.json();

        renderTasks(data);

    } catch (error) {

        console.error(error);

        tasksElement.innerHTML = `
            <p>Не удалось загрузить задачи.</p>
        `;
    }
}


function renderTasks(data) {

    tasksElement.innerHTML = "";

    const title = document.createElement("h1");

    title.textContent = data.title;

    tasksElement.appendChild(title);


    data.tasks.forEach(task => {

        const article = document.createElement("article");

        article.className = "task";

        article.innerHTML = `
            <h2>
                Задача ${task.id}. ${task.title}
            </h2>

            <div class="task-text">
                ${markdownToHtml(task.text)}
            </div>

            ${
                task.hint
                    ? `
                        <details class="hint">
                            <summary>
                                Показать подсказку
                            </summary>

                            <div class="hint-content">
                                ${markdownToHtml(task.hint)}
                            </div>
                        </details>
                    `
                    : ""
            }
        `;

        tasksElement.appendChild(article);
    });
}


async function init() {

    try {

        const data = await loadIndex();

        renderSubjects(data);

    } catch (error) {

        console.error(error);

        categoriesElement.innerHTML = `
            <p>Не удалось загрузить список тем.</p>
        `;
    }
}


init();