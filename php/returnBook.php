<?php
require "auth.php";
require "db.php";
header('Content-Type: application/json');

$borrowId = $_POST['borrowId'] ?? 0;

$stmt = $conn->prepare("UPDATE BorrowRecords SET Status = 'Returned', ReturnDate = CURDATE() WHERE BorrowID = ?");
$stmt->bind_param("i", $borrowId);

if ($stmt->execute()) {
    // Find the related book and add 1 back to its quantity
    $find = $conn->prepare("SELECT BookID FROM BorrowRecords WHERE BorrowID = ?");
    $find->bind_param("i", $borrowId);
    $find->execute();
    $row = $find->get_result()->fetch_assoc();

    if ($row) {
        $update = $conn->prepare("UPDATE Books SET Quantity = Quantity + 1 WHERE BookID = ?");
        $update->bind_param("i", $row['BookID']);
        $update->execute();
    }

    echo json_encode(["success" => true, "message" => "Book returned"]);
} else {
    echo json_encode(["success" => false, "message" => "Could not return book"]);
}

$conn->close();
