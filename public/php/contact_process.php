<?php

// get the key from a file that can be gitignored
require('grc_key.php');

// honeypot from https://www.phptutorial.net/php-tutorial/php-contact-form/
    // check the honeypot
    // $honeypot = filter_input(INPUT_POST, 'nickname', FILTER_SANITIZE_STRING);
    // if ($honeypot) {
    //     header($_SERVER['SERVER_PROTOCOL'] . ' 405 Method Not Allowed');
    //     exit;
    // }

// do we need to add the honeypot input to the json and check that here?

$contentType = isset($_SERVER["CONTENT_TYPE"]) ? trim($_SERVER["CONTENT_TYPE"]) : '';

if ($contentType === "application/json") {

    // get the post data
    // security issues of php://input
    // https://stackoverflow.com/questions/44572354/is-php-input-secure-if-not-how-to-secure-it
    // seems like it should ok as long as whatever data we get from it is sanitized
    $json = file_get_contents("php://input");
    // convert the json to a php array
    $data = json_decode($json, true);

    // now getting secret key from require (see above)
    // $secret_key = 'key-was-here';
    $response_token = $data["token"];

    // from https://www.texelate.co.uk/blog/use-php-to-validate-google-recaptcha
    
    $querydata = [

        'secret' => $grckey,
        'response' => $response_token
    
    ];
    
    $curl = curl_init();
    
    curl_setopt($curl, CURLOPT_POST, true);
    curl_setopt($curl, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($curl, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($curl, CURLOPT_URL, 'https://www.google.com/recaptcha/api/siteverify');
    curl_setopt($curl, CURLOPT_POSTFIELDS, http_build_query($querydata));
    
    $response = curl_exec($curl);
    $response = json_decode($response, true);
    
    if ($response['success'] === false) {
    
        // Failure
        echo 'Verification failed' . "\r\n";
        echo 'Success is: ' . $response["success"] . "\r\n";
        echo 'Error codes: ' . $response["error-codes"] . "\r\n";
        echo '$grckey is: ' . $grckey . "\r\n";
        echo '$response is: ';
        print_r ($response);
    
    } else {
    
        // Success

        echo 'Verification succeeded!' . "\r\n";
        echo 'Success is: ' . $response["success"] . "\r\n";
        $name = filter_var($data["name"], FILTER_SANITIZE_STRING);
        $sender = filter_var($data["email"], FILTER_SANITIZE_EMAIL);

        // leave email validation for now, don't want to be rejecting mistyped emails, sanitize should be fine
        // // validate e-mail
        // // filter_var validate_email returns the filtered data on success, FALSE on failure
        // if (filter_var($sender, FILTER_VALIDATE_EMAIL)) {
        //     $sender = $sender;
        // } else {
        //     $sender = 'No valid email address supplied';
        // }

        $msg = filter_var($data["msg"], FILTER_SANITIZE_STRING);
        
        // add the name to the end of the message
        $msg .= "\r\n\r\n" . "From: "  . $name . "\r\n" . $sender;
        // right, edge doesn't seem to allow php mail()
        // unless the sender domain matches the site domain
        // so we need some way of fixing that while
        // still alowing us to get the users email address

        // let's try putting it in $subject

        // $headers = "From: " . $name . " " . $sender;

        // pretty sure this one works
        // $headers = 'From:' . $sender;

        // $headers = 'From:contact@guyblanchfield.co.uk';

        // from w3schools
        // $headers = "From: webmaster@example.com" . "\r\n" .
        // $headers = "From: webmaster@dayeight.com" . "\r\n" .

        // adapted from php manual
        $headers = 'From: webmaster@guyblanchfield.co.uk' . "\r\n" .
                        'Reply-To: webmaster@guyblanchfield.co.uk' . "\r\n" .
                        'X-Mailer: PHP/' . phpversion();

        // always going to be me
        $recipient = "guyblanchfield@gmail.com";
        // always going to be the same
        // $subject = "Message from ".$sender." Through Your Contact Form";
        $subject = "Message from Day Eight Contact Form";

        // send the message
        // mail($recipient, $subject, $msg, $headers);
        // mail($recipient, $subject, $msg, $headers);

        
        // email me for now
        // mail("guyblanchfield@gmail.com", "Message from Day Eight Contact Form", "This is the message", "From:contact@dayeight.co.uk");
        // mail($recipient, $subject, $msg, $headers);

        // testing mail function
        // $testto      = 'guyblanchfield@gmail.com';
        $testto      = 'guyblanchfield@proton.me';
        $testsubject = 'the subject';
        $testmessage = 'hello';
        // From: closeyou@sh-cp30.lax2.servername.online definitely works
        // let's see if guyblanchfield.co.uk works
        // yep, that works too
        $testheaders = 'From: webmaster@guyblanchfield.co.uk' . "\r\n" .
                        'Reply-To: webmaster@guyblanchfield.co.uk' . "\r\n" .
                        'X-Mailer: PHP/' . phpversion();

        mail($recipient, $subject, $msg, $headers);

        // echo all this stuff out for now
        echo "Echoing the variables:" . "\r\n" . $name . ' ' . $sender . ' ' . $msg . ' ' . $headers . ' ' . $recipient . ' ' . $subject . "\r\n" . "End the echo";

    
    }

    

        

    
    // dump the array of the data to the response
    // var_dump($data);

    // output the array as readable text
    // foreach($data as $k => $v) {
    //     echo $k . ": " . $v;
    //     echo "<br>";
    // }

    // maybe check for the identifying var (if we set one in contact.js)
    // e.g.
    // $src = filter_var($data["src"], FILTER_SANITIZE_STRING);
    // if ($src !== 'grb_contact_js') { 
    //      header($_SERVER['SERVER_PROTOCOL'] . ' 405 Method Not Allowed');
    //      exit; 
    //}
    // really needs to be done by randomly generating value for the user's
    // session and adding that as a hidden input in the form
    // see https://stackoverflow.com/questions/7137545/post-request-origins/7137693

    
    // send the message
    // mail($recipient, $subject, $msg, $headers);
    
}


