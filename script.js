"use strict";

// Get HTML elements
const blogForm = document.getElementById("blog-form");
const titleInput = document.getElementById("post-title");
const contentInput = document.getElementById("post-content");
const postList = document.getElementById("post-list");
const postCount = document.getElementById("post-count");
const feedback = document.getElementById("feedback");

// Local storage key
const STORAGE_KEY = "miniblog-posts";

// Read previously saved posts
function getSavedPosts() {

    try {
        const storedData = localStorage.getItem(STORAGE_KEY);
        const posts = storedData ? JSON.parse(storedData) : [];

        return Array.isArray(posts) ? posts : [];

    } catch (error) {
        console.error("Unable to read saved posts:", error);
        return [];
    }
}

// Save posts in browser storage
function savePosts(posts) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
        return true;

    } catch (error) {
        console.error("Unable to save posts:", error);
        return false;
    }
}

// Create a post card
function createPostCard(post) {

    const card = document.createElement("article");
    card.className = "post-card";

    const heading = document.createElement("h3");
    heading.textContent = post.title;

    const content = document.createElement("p");
    content.textContent = post.content;

    const date = document.createElement("span");
    date.className = "post-date";
    date.textContent = "Published: " +
        new Date(post.createdAt).toLocaleString();

    const removeButton = document.createElement("button");
    removeButton.className = "delete-btn";
    removeButton.textContent = "Delete Post";

    removeButton.addEventListener("click", function () {
        removePost(post.id);
    });

    card.append(heading, content, date, removeButton);

    return card;
}

// Display all saved posts
function renderPosts() {

    const posts = getSavedPosts();

    postList.replaceChildren();

    postCount.textContent =
        posts.length + (posts.length === 1 ? " Post" : " Posts");

    if (posts.length === 0) {

        const empty = document.createElement("p");
        empty.className = "empty-message";
        empty.textContent =
            "No blog posts yet. Create your first post!";

        postList.appendChild(empty);
        return;
    }

    posts.forEach(function (post) {
        postList.appendChild(createPostCard(post));
    });
}

// Add a new blog post
function addPost(title, content) {

    const posts = getSavedPosts();

    const newPost = {
        id: crypto.randomUUID(),
        title: title,
        content: content,
        createdAt: new Date().toISOString()
    };

    posts.unshift(newPost);

    if (!savePosts(posts)) {
        feedback.textContent =
            "Could not save the post. Browser storage may be full.";
        return;
    }

    renderPosts();

    blogForm.reset();

    feedback.textContent = "Your blog post was published successfully!";
}

// Delete a selected blog post
function removePost(postId) {

    const posts = getSavedPosts();

    const updatedPosts = posts.filter(function (post) {
        return post.id !== postId;
    });

    if (!savePosts(updatedPosts)) {
        feedback.textContent = "Unable to delete the post.";
        return;
    }

    renderPosts();

    feedback.textContent = "Blog post deleted successfully.";
}

// Handle new post submission
blogForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const title = titleInput.value.trim();
    const content = contentInput.value.trim();

    if (!title || !content) {
        feedback.textContent =
            "Please enter both a title and blog content.";
        return;
    }

    addPost(title, content);

});

// Load posts when the webpage opens
renderPosts();