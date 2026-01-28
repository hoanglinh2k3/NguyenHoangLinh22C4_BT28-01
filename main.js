
const API = "http://localhost:3000";
let currentPostId = null;

async function getJSON(url, options = {}) {
    const res = await fetch(url, options);
    return res.ok ? res.json() : null;
}



async function loadPosts() {
    const posts = await getJSON(`${API}/posts`);
    const tbody = document.getElementById("posts-body");
    tbody.innerHTML = "";

    posts.forEach(p => {
        const tr = document.createElement("tr");
        if (p.isDeleted) tr.classList.add("deleted");

        tr.innerHTML = `
            <td>${p.id}</td>
            <td>${p.title}</td>
            <td>${p.views}</td>
            <td>
                ${p.isDeleted ? "" : `
                <button onclick="editPost('${p.id}')">Edit</button>
                <button onclick="softDeletePost('${p.id}')">Delete</button>
                <button onclick="loadComments('${p.id}')">Comments</button>
                `}
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function savePost() {
    const id = document.getElementById("post-id").value.trim();
    const title = document.getElementById("post-title").value;
    const views = document.getElementById("post-views").value;

    const posts = await getJSON(`${API}/posts`);

    if (id) {
        const old = posts.find(p => p.id === id);
        await fetch(`${API}/posts/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...old, title, views })
        });
    } else {
        const maxId = Math.max(...posts.map(p => Number(p.id)));
        const newId = String(maxId + 1);
        await fetch(`${API}/posts`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                id: newId,
                title,
                views,
                isDeleted: false
            })
        });
    }

    clearPostForm();
    await loadPosts();

    if (currentPostId) {
        loadComments(currentPostId);
    }
}

async function editPost(id) {
    const post = await getJSON(`${API}/posts/${id}`);
    document.getElementById("post-id").value = post.id;
    document.getElementById("post-title").value = post.title;
    document.getElementById("post-views").value = post.views;
}

async function softDeletePost(id) {
    const post = await getJSON(`${API}/posts/${id}`);
    await fetch(`${API}/posts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...post, isDeleted: true })
    });
    await loadPosts();
}

function clearPostForm() {
    document.getElementById("post-id").value = "";
    document.getElementById("post-title").value = "";
    document.getElementById("post-views").value = "";
}

/* ================= COMMENTS ================= */

async function loadComments(postId) {
    currentPostId = postId;
    document.getElementById("comment-post-id").value = postId;

    const comments = await getJSON(`${API}/comments?postId=${postId}`);
    const ul = document.getElementById("comments-list");
    ul.innerHTML = "";

    comments.forEach(c => {
        const li = document.createElement("li");
        if (c.isDeleted) li.classList.add("deleted");

        li.innerHTML = `
            ${c.text}
            ${c.isDeleted ? "" : `
            <button onclick="editComment('${c.id}')">Edit</button>
            <button onclick="softDeleteComment('${c.id}')">Delete</button>
            `}
        `;
        ul.appendChild(li);
    });
}

async function saveComment() {
    const id = document.getElementById("comment-id").value.trim();
    const postId = document.getElementById("comment-post-id").value;
    const text = document.getElementById("comment-text").value;

    const comments = await getJSON(`${API}/comments`);

    if (id) {
        const old = comments.find(c => c.id === id);
        await fetch(`${API}/comments/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...old, text })
        });
    } else {
        const maxId = Math.max(...comments.map(c => Number(c.id)));
        const newId = String(maxId + 1);
        await fetch(`${API}/comments`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                id: newId,
                postId,
                text,
                isDeleted: false
            })
        });
    }

    clearCommentForm();
    loadComments(postId);
}

async function editComment(id) {
    const comment = await getJSON(`${API}/comments/${id}`);
    document.getElementById("comment-id").value = comment.id;
    document.getElementById("comment-text").value = comment.text;
}

async function softDeleteComment(id) {
    const comment = await getJSON(`${API}/comments/${id}`);
    await fetch(`${API}/comments/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...comment, isDeleted: true })
    });
    loadComments(comment.postId);
}

function clearCommentForm() {
    document.getElementById("comment-id").value = "";
    document.getElementById("comment-text").value = "";
}

loadPosts();
