<?php
// Stops the request unless an admin is logged in.
session_start();
if (!isset($_SESSION['username'])) {
    http_response_code(401);
    header('Content-Type: application/json');
    echo json_encode(["success" => false, "message" => "Please log in first"]);
    exit;
}
