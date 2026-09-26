USE support_ticket_db;

INSERT INTO users (name,email,password_hash,role) VALUES
('Agent One','agent@example.com','$2b$10$HlOHnXtGVmINieKIxK2TSuQYVqWA/Vw8I9anizp274D9zNlLPSGsO','agent'),
('Agent Two','agent2@example.com','$2b$10$HlOHnXtGVmINieKIxK2TSuQYVqWA/Vw8I9anizp274D9zNlLPSGsO','agent'),
('Customer One','customer@example.com','$2b$10$fSDsDm8MQsIWtq/8q8ftuOO/DBqU4./Sgcio1QjHeY.iqHPgEpdhu','customer')
ON DUPLICATE KEY UPDATE
	name=VALUES(name),
	role=VALUES(role),
	password_hash=COALESCE(users.password_hash, VALUES(password_hash));

INSERT INTO tickets (user_id,subject,description,priority,status,assigned_to)
SELECT c.id,'Unable to reset password','I requested a password reset but have not received the email.','high','open',a.id
FROM users c CROSS JOIN users a
WHERE c.email='customer@example.com' AND a.email='agent@example.com'
AND NOT EXISTS (SELECT 1 FROM tickets WHERE subject='Unable to reset password');

INSERT INTO tickets (user_id,subject,description,priority,status,assigned_to)
SELECT c.id,'Billing question','Please explain the latest invoice charge.','medium','in_progress',a.id
FROM users c CROSS JOIN users a
WHERE c.email='customer@example.com' AND a.email='agent2@example.com'
AND NOT EXISTS (SELECT 1 FROM tickets WHERE subject='Billing question');
