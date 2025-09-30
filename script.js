// script.js (usa el JS que pasaste, limpiado y sin inyectar estilos)
document.addEventListener('DOMContentLoaded', function() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const scrollToTopBtn = document.querySelector('.scroll-to-top');
    const modal = document.getElementById('game-modal');
    const closeModal = document.querySelector('.close');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const detailContents = document.querySelectorAll('.detail-content');

    // Mobile Navigation toggle
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
            const expanded = hamburger.getAttribute('aria-expanded') === 'true';
            hamburger.setAttribute('aria-expanded', String(!expanded));
        });
    }

    // Close mobile menu when clicking a nav link
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.addEventListener('click', () => {
            if (hamburger && navMenu) {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
                hamburger.setAttribute('aria-expanded', 'false');
            }
        });
    });

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // Scroll to top button visibility
    window.addEventListener('scroll', function() {
        if (scrollToTopBtn) {
            if (window.pageYOffset > 300) {
                scrollToTopBtn.classList.add('show');
            } else {
                scrollToTopBtn.classList.remove('show');
            }
        }
    });

    // Animated counters for stats
    function animateCounters() {
        const counters = document.querySelectorAll('.stat-number');
        const speed = 60;

        counters.forEach(counter => {
            const target = parseFloat(counter.getAttribute('data-target')) || 0;
            let current = 0;
            const increment = target / speed;

            const updateCount = () => {
                if (current < target) {
                    current += increment;
                    counter.innerText = Math.min(current, target).toFixed(1);
                    requestAnimationFrame(updateCount);
                } else {
                    counter.innerText = target.toFixed(1);
                }
            };
            updateCount();
        });
    }

    // Intersection Observer for reveal animations and triggering counters once
    const observerOptions = { threshold: 0.12, rootMargin: '0px 0px -50px 0px' };
    let countersAnimated = false;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                if (entry.target.classList.contains('stats-section') && !countersAnimated) {
                    animateCounters();
                    countersAnimated = true;
                }
            }
        });
    }, observerOptions);

    // Observe all section elements
    document.querySelectorAll('section').forEach(section => observer.observe(section));

    // Tech filter (tabs) functionality
    if (filterButtons && filterButtons.length) {
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                const filter = this.getAttribute('data-filter');

                // Update active state
                filterButtons.forEach(btn => {
                    btn.classList.remove('active');
                    btn.setAttribute('aria-selected', 'false');
                });
                this.classList.add('active');
                this.setAttribute('aria-selected', 'true');

                // Hide all detail contents
                detailContents.forEach(content => {
                    content.classList.remove('active');
                    content.setAttribute('aria-hidden', 'true');
                });

                // Show selected content
                const targetContent = document.getElementById(`${filter}-details`);
                if (targetContent) {
                    targetContent.classList.add('active');
                    targetContent.setAttribute('aria-hidden', 'false');
                }
            });
        });
    }

    // Modal close logic
    if (closeModal && modal) {
        closeModal.addEventListener('click', function() {
            modal.style.display = 'none';
            modal.setAttribute('aria-hidden', 'true');
        });

        // Close modal when clicking outside
        window.addEventListener('click', function(e) {
            if (e.target === modal) {
                modal.style.display = 'none';
                modal.setAttribute('aria-hidden', 'true');
            }
        });
    }

    // ===================== GAME FUNCTIONS =====================

    window.startTrivia = function() {
        if (!modal) return;
        const gameContent = document.getElementById('game-content');
        if (!gameContent) return;

        const triviaQuestions = [
            { question: "¿Qué porcentaje de crecimiento anual se espera para el mercado de IA en entretenimiento?", options: ["15.2%", "26.4%", "32.1%", "18.7%"], correct: 1 },
            { question: "¿Cuál es el valor esperado del mercado de IA en entretenimiento para 2028?", options: ["20.15 mil millones USD", "30.72 mil millones USD", "25.48 mil millones USD", "35.92 mil millones USD"], correct: 1 },
            { question: "¿Qué plataforma de streaming utiliza Runway AI para generar contenido?", options: ["Amazon Prime", "Disney+ y Netflix", "Hulu", "HBO Max"], correct: 1 },
            { question: "¿En qué año Netflix cerró su estudio AAA Team Blue para invertir en IA?", options: ["2023", "2024", "2025", "2022"], correct: 1 }
        ];

        let currentQuestion = 0;
        let score = 0;

        function showQuestion() {
            const q = triviaQuestions[currentQuestion];
            gameContent.innerHTML = `
                <h3>Trivia IA - Pregunta ${currentQuestion + 1}/${triviaQuestions.length}</h3>
                <div class="trivia-question">
                    <p><strong>${q.question}</strong></p>
                    <div class="trivia-options">
                        ${q.options.map((option, index) => `<button class="trivia-option" data-index="${index}">${option}</button>`).join('')}
                    </div>
                    <div class="trivia-score">Puntuación: ${score}/${triviaQuestions.length}</div>
                </div>
            `;

            gameContent.querySelectorAll('.trivia-option').forEach(btn => {
                btn.addEventListener('click', function() {
                    const selectedIndex = parseInt(this.getAttribute('data-index'));
                    checkAnswer(selectedIndex);
                });
            });
        }

        function checkAnswer(selectedIndex) {
            const q = triviaQuestions[currentQuestion];
            const options = gameContent.querySelectorAll('.trivia-option');

            // mark correct & incorrect
            if (options[q.correct]) options[q.correct].classList.add('correct');
            if (selectedIndex !== q.correct && options[selectedIndex]) options[selectedIndex].classList.add('incorrect');
            if (selectedIndex === q.correct) score++;

            options.forEach(btn => btn.disabled = true);

            setTimeout(() => {
                currentQuestion++;
                if (currentQuestion < triviaQuestions.length) showQuestion();
                else showResults();
            }, 1200);
        }

        function showResults() {
            const percentage = (score / triviaQuestions.length * 100).toFixed(0);
            let message = "";
            if (percentage >= 80) message = "¡Excelente! Eres un experto en IA.";
            else if (percentage >= 60) message = "¡Bien! Tienes buenos conocimientos.";
            else if (percentage >= 40) message = "Regular. Puedes mejorar leyendo más.";
            else message = "Necesitas estudiar más sobre IA.";

            gameContent.innerHTML = `
                <h3>Resultados del Trivia</h3>
                <div class="trivia-results">
                    <div class="score-circle">
                        <span class="score-percentage">${percentage}%</span>
                        <span class="score-text">${score}/${triviaQuestions.length}</span>
                    </div>
                    <p><strong>${message}</strong></p>
                    <button class="game-btn" onclick="startTrivia()">Jugar de Nuevo</button>
                </div>
            `;
        }

        modal.style.display = 'flex';
        modal.setAttribute('aria-hidden', 'false');
        showQuestion();
    };

    window.generateIdea = function() {
        if (!modal) return;
        const gameContent = document.getElementById('game-content');
        if (!gameContent) return;

        const genres = ["Ciencia Ficción", "Romance", "Thriller", "Comedia", "Drama", "Fantasía", "Horror", "Acción"];
        const themes = ["Inteligencia Artificial", "Viajes en el Tiempo", "Realidad Virtual", "Robots", "Futuro Distópico", "Superhéroes", "Aliens", "Magia"];
        const settings = ["Espacio", "Ciudad Submarina", "Post-Apocalíptico", "Medieval", "Cyberpunk", "Steampunk", "Escuela", "Hospital"];

        const randomGenre = genres[Math.floor(Math.random() * genres.length)];
        const randomTheme = themes[Math.floor(Math.random() * themes.length)];
        const randomSetting = settings[Math.floor(Math.random() * settings.length)];

        gameContent.innerHTML = `
            <h3>Generador de Ideas IA</h3>
            <div class="idea-generator">
                <div class="idea-card">
                    <p><strong>Género:</strong> ${randomGenre}</p>
                    <p><strong>Tema:</strong> ${randomTheme}</p>
                    <p><strong>Ambientación:</strong> ${randomSetting}</p>
                </div>
                <div class="idea-description">
                    <p>Una historia de <strong>${randomGenre.toLowerCase()}</strong> que explora el tema de <strong>${randomTheme.toLowerCase()}</strong> en un ambiente <strong>${randomSetting.toLowerCase()}</strong>.</p>
                </div>
                <button class="game-btn" onclick="generateIdea()">Generar Nueva Idea</button>
            </div>
        `;

        modal.style.display = 'flex';
        modal.setAttribute('aria-hidden', 'false');
    };

    window.startTimeline = function() {
        if (!modal) return;
        const gameContent = document.getElementById('game-content');
        if (!gameContent) return;

        const events = [
            { year: "1997", event: "Deep Blue vence al campeón mundial de ajedrez" },
            { year: "2006", event: "Netflix lanza su algoritmo de recomendaciones" },
            { year: "2016", event: "AlphaGo derrota al campeón mundial de Go" },
            { year: "2020", event: "GPT-3 revoluciona la generación de texto" },
            { year: "2024", event: "Netflix cierra Team Blue para apostar por IA" },
            { year: "2025", event: "Disney y Netflix adoptan Runway AI masivamente" }
        ];

        const shuffledEvents = [...events].sort(() => Math.random() - 0.5);
        let userOrder = [];

        function showTimeline() {
            gameContent.innerHTML = `
                <h3>Timeline de la IA - Ordena los Eventos</h3>
                <div class="timeline-game">
                    <p>Haz click en los eventos en orden cronológico:</p>
                    <div class="timeline-events">
                        ${shuffledEvents.map((event) => `<div class="timeline-event" data-year="${event.year}"><strong>${event.year}</strong>: ${event.event}</div>`).join('')}
                    </div>
                    <div class="timeline-drop-zone">
                        <p>Suelta los eventos aquí en orden:</p>
                        <div class="dropped-events"></div>
                    </div>
                    <button class="game-btn" onclick="checkTimeline()" style="display:none" id="check-timeline">Verificar Orden</button>
                </div>
            `;

            const eventElements = gameContent.querySelectorAll('.timeline-event');
            const dropZone = gameContent.querySelector('.dropped-events');
            const checkButton = gameContent.querySelector('#check-timeline');

            eventElements.forEach(eventEl => {
                eventEl.addEventListener('click', function() {
                    if (this.parentElement.classList.contains('timeline-events')) {
                        dropZone.appendChild(this);
                        userOrder.push(this.getAttribute('data-year'));
                        if (userOrder.length === events.length) {
                            checkButton.style.display = 'inline-block';
                        }
                    }
                });
            });

            window.checkTimeline = function() {
                const correctOrder = events.slice().sort((a, b) => parseInt(a.year) - parseInt(b.year)).map(e => e.year);
                const isCorrect = JSON.stringify(userOrder) === JSON.stringify(correctOrder);
                let resultMessage = isCorrect ? "¡Perfecto! Has ordenado correctamente la cronología de la IA en entretenimiento." : `Incorrecto. El orden correcto es: ${correctOrder.join(' → ')}`;

                gameContent.innerHTML = `
                    <h3>Resultado del Timeline</h3>
                    <div class="timeline-result">
                        <p><strong>${resultMessage}</strong></p>
                        <div class="correct-timeline">
                            <h4>Cronología Correcta:</h4>
                            ${events.slice().sort((a,b)=>parseInt(a.year)-parseInt(b.year)).map(ev => `<div class="timeline-item"><strong>${ev.year}</strong>: ${ev.event}</div>`).join('')}
                        </div>
                        <button class="game-btn" onclick="startTimeline()">Jugar de Nuevo</button>
                    </div>
                `;
            };
        }

        modal.style.display = 'flex';
        modal.setAttribute('aria-hidden', 'false');
        showTimeline();
    };

    // Scroll to top
    window.scrollToTop = function() {
        window.scrollTo({ top:0, behavior:'smooth' });
    };
});

