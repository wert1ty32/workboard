import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./RegistrationForm.css";

const RegistrationForm: React.FC = () => {
    // Стейти для підказок (твоя логіка)
    const [nameHelp, setNameHelp] = useState(false);
    const [emailHelp, setEmailHelp] = useState(false); // Виправив назву (було password)

    // 2. Створюємо стейти для збереження того, що вводить користувач
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");

    // 3. Ініціалізуємо хук навігації
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        // Тут логіка відправки даних на бекенд (який підключений до твоєї Neon DB)
        try {
            console.log("Відправка даних:", { name, email });

            // Імітація запиту до API (наприклад, fetch('/api/register', ...))
            // Якщо сервер каже, що все ок:

            // 4. Перенаправляємо користувача на наступну сторінку (наприклад, /dashboard або /welcome)
            navigate("/dashboard");

        } catch (error) {
            console.error("Помилка при реєстрації:", error);
        }
    };

    return (
        <>
            <div className="wrapper">
                <h1>Register For An Account</h1>
                <form className="form" method="post" onSubmit={handleSubmit}>
                    <input
                        type="text"
                        className="name"
                        placeholder="Name"
                        value={name} // Зв'язуємо інпут зі стейтом
                        onChange={(e) => setName(e.target.value)} // Оновлюємо стейт при вводі
                        onFocus={() => setNameHelp(true)}
                        onBlur={() => setNameHelp(false)}
                    />
                    <div>
                        <p className={`name-help${nameHelp ? " visible" : ""}`}>
                            Please enter your first and last name.
                        </p>
                    </div>

                    <input
                        type="email"
                        className="email"
                        placeholder="Email"
                        value={email} // Зв'язуємо інпут зі стейтом
                        onChange={(e) => setEmail(e.target.value)} // Оновлюємо стейт при вводі
                        onFocus={() => setEmailHelp(true)}
                        onBlur={() => setEmailHelp(false)}
                    />
                    <div>
                        <p className={`email-help${emailHelp ? " visible" : ""}`}>
                            Please enter your current email address.
                        </p>
                    </div>

                    <input type="submit" className="submit" value="Register" />
                </form>
            </div>
        </>
    );
};

export default RegistrationForm;