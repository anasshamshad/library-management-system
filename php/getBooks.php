<?php
require "db.php";
header('Content-Type: application/json');

$search = $_GET['search'] ?? '';

if ($search !== '') {
    $stmt = $conn->prepare("SELECT * FROM Books WHERE Title LIKE ? OR Author LIKE ? ORDER BY BookID DESC");
    $like = "%" . $search . "%";
    $stmt->bind_param("ss", $like, $like);
    $stmt->execute();
    $result = $stmt->get_result();
} else {
    $result = $conn->query("SELECT * FROM Books ORDER BY BookID DESC");
}

$books = [];
while ($row = $result->fetch_assoc()) {
    $books[] = $row;
}

echo json_encode($books);
$conn->close();
