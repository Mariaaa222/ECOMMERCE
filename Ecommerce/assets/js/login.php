<?php
include 'connect.php';
session_start();

if(isset($_POST['signIn'])){
    $email = $_POST['email'];
    $password = $_POST['password'];

    $sql = "SELECT * FROM users WHERE email='$email'";
    $result = $conn->query($sql);
    if($result->num_rows > 0){
        $row = $result->fetch_assoc();
        if (password_verify($password, $row['password'])) {
            $_SESSION['registerFname'] = $row['firstName'];
            $_SESSION['registerLname'] = $row['lastName'];
            $_SESSION['registerUsername'] = $row['username'];
            $_SESSION['registerEmail'] = $row['email'];
            $_SESSION['registerPassword'] = $row['password'];
            header("Location: main.html"); // Redirect to main.php after successful login
            exit();
        } else {
            echo "Incorrect Password";
        }
    } else {
        echo "Email Not Found";
    }
}
?>