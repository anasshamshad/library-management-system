<?php
require "auth.php";
require "db.php";
header('Content-Type: application/json');

$title = $_POST['title'] ?? '';
$author = $_POST['author'] ?? '';
$category = $_POST['category'] ?? '';
$quantity = $_POST['quantity'] ?? 0;

if ($title === '' || $author === '') {
    echo json_encode(["success" => false, "message" => "Title and Author are required"]);
    exit;
}

$stmt = $conn->prepare("INSERT INTO Books (Title, Author, Category, Quantity) VALUES (?, ?, ?, ?)");
$stmt->bind_param("sssi", $title, $author, $category, $quantity);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Book added"]);
} else {
    echo json_encode(["success" => false, "message" => "Could not add book"]);
}

$stmt->close();
$conn->close();
