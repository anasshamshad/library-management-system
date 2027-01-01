<?php
$host = "localhost";
$user = "root";       
$password = "";        
$database = "library_management";

$conn = new mysqli($host, $user, $password, $database);

if ($conn->connect_error) {
    header('Content-Type: application/json');
    die(json_encode(["success" => false, "message" => "Database connection failed: " . $conn->connect_error]));
}
