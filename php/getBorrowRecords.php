<?php
require "auth.php";
require "db.php";
header('Content-Type: application/json');

$sql = "SELECT br.BorrowID, br.StudentName, b.Title AS BookTitle, br.BookID,
               br.IssueDate, br.ReturnDate, br.Status
        FROM BorrowRecords br
        JOIN Books b ON br.BookID = b.BookID
        ORDER BY br.BorrowID DESC";

$result = $conn->query($sql);

$records = [];
while ($row = $result->fetch_assoc()) {
    $records[] = $row;
}

echo json_encode($records);
$conn->close();
