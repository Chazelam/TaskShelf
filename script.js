const categoriesElement = document.getElementById("categories");
const tasksElement = document.getElementById("tasks");


// Пока категории задаём вручную.
// Позже build.py сможет генерировать этот список автоматически.
const categories = [
    {
        id: "slices",
        title: "Срезы строк",
        file: "data/python/slices.json"
    },
    {
        id: "integer-division",
        title: "Целочисленное деление",
        file: "data/python/integer-division.json"
    },
    {
        id: "loops",
        title: "Циклы",
        file: "data/python/loops.json"
    }
];


function markdownToHtml(text) {
    return text
        // code
        .replace(/`([^`]+)`/g, "<code>$1</code>")

        // bold
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")

        // paragraphs
        .split("\n\n")
        .map(paragraph => `<p>${paragraph.replace(/\n/g, "<br>")}</p>`)
        .join("");
}


function renderCategories() {
    categoriesElement.innerHTML = "";

    categories.forEach((category, index) => {

        const button = document.createElement("button");

        button.className = "category";
        button.textContent = category.title;

        button.addEventListener("click", () => {
            loadCategory(category);

            document
                .querySelectorAll(".category")
                .forEach(element => {
                    element.classList.remove("active");
                });

            button.classList.add("active");
        });

        categoriesElement.appendChild(button);

        // Открываем первую категорию автоматически
        if (index === 0) {
            button.classList.add("active");
            loadCategory(category);
        }
    });
}


async function loadCategory(category) {

    tasksElement.innerHTML = "<p>Загрузка...</p>";

    try {
        const response = await fetch(category.file);

        if (!response.ok) {
            throw new Error(
                `Не удалось загрузить ${category.file}`
            );
        }

        const data = await response.json();

        renderTasks(data);

    } catch (error) {

        console.error(error);

        tasksElement.innerHTML = `
            <p>
                Не удалось загрузить задачи.
            </p>
        `;
    }
}


function renderTasks(data) {

    tasksElement.innerHTML = "";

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
                            <summary>Показать подсказку</summary>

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


renderCategories();