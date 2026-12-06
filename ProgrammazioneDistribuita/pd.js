// Macro categorie di Programmazione Distribuita (Programma Completo: Lezioni 0 -> 18)
const pdCategories = [
    { id: 'concorrenza', title: '1. Concorrenza e Thread', desc: 'Multicore, Processi vs Thread, Stati e Interrupt', icon: '🧵', customColor: null },
    { id: 'modelli', title: '2. Modelli e Trasparenza', desc: 'RM-ODP, Trasparenze, Middleware, CORBA/.NET/JEE', icon: '🌐', customColor: null },
    { id: 'socket', title: '3. Socket e Stream', desc: 'TCP/UDP, ServerSocket, Socket e Flussi I/O', icon: '🔌', customColor: null },
    { id: 'rmi', title: '4. Java RMI', desc: 'Stub/Skeleton, RRL, Marshalling e Registry', icon: '📡', customColor: null },
    { id: 'javaee', title: '5. Java EE e Container', desc: 'Architettura 3-Tier, Container e Packaging WAR/EAR', icon: '🏢', customColor: null },
    { id: 'cdi', title: '6. CDI, AOP ed Eventi', desc: 'Injection, Scope, Interceptors, Decorators, Eventi', icon: '💉', customColor: null },
    { id: 'lab', title: '7. Setup & Lab (GlassFish)', desc: 'NetBeans, Servlet CDI, Logger Producer e OSGi', icon: '🛠️', customColor: null },
    { id: 'jpa', title: '8. Java Persistence (JPA)', desc: 'Entità, EntityManager, Stati, JPQL, Relazioni ORM', icon: '🗄️', customColor: null },
    { id: 'ejb', title: '9. Enterprise JavaBeans', desc: 'Stateless, Stateful, Singleton, Sicurezza e JTA', icon: '⚙️', customColor: null },
    { id: 'jms', title: '10. JMS & Message-Driven', desc: 'MOM, Queue/Topic, Affidabilità, Selettori e MDB', icon: '📨', customColor: null }
];

// Appunti dettagliati per ogni modulo
const pdNotes = [
    // --- 1. CONCORRENZA E THREAD (Lezione 0 & Lezione 2) ---
    {
        id: 101,
        category: 'concorrenza',
        title: "1. Multicore, Latenze e Processi vs Thread",
        summary: "Power wall, gerarchia memorie, differenza tra spazio isolato e condiviso.",
        details: `
            <p><b>La Svolta Multicore:</b> A causa del <i>power wall</i> e della dissipazione termica, non è più possibile aumentare indefinitamente il clock di un singolo core. Si integrano più core sullo stesso chip condividendo la memoria centrale. Per la <b>Legge di Amdahl</b>, lo speedup non è mai perfettamente lineare per via dell'overhead di coordinamento.</p>
            <p><b>Latenze di Sistema:</b></p>
            <ul>
                <li><b>Cache Miss (L1/L2):</b> decine di cicli di clock (recupero da L3 o RAM).</li>
                <li><b>Context Switch:</b> migliaia di cicli di clock (salvataggio registri, PC, stack pointer; troppi thread causano <i>thrashing</i>).</li>
                <li><b>Page Fault:</b> milioni di cicli di clock (caricamento pagina da disco/swap per mancanza in RAM).</li>
            </ul>
            <hr>
            <p><b>Processo vs Thread:</b></p>
            <ul>
                <li><b>Processo:</b> istanza in esecuzione con <b>spazio di indirizzamento virtuale isolato</b> (codice, heap, file descriptor). Comunica solo via IPC (socket, pipe, shared memory).</li>
                <li><b>Thread:</b> unità schedulabile dentro un processo. <b>Condivide</b> segmento codice, heap, variabili statiche e file aperti; possiede <b>privatamente</b> TID, Program Counter (PC), registri CPU e <b>call-stack</b>.</li>
            </ul>
        `,
        examples: `
            <div style="background: #f5f3ff; padding: 15px; border-radius: 10px; border-left: 4px solid #8b5cf6;">
                <p><b>Distinzione d'Esame:</b></p>
                <p>Definire il thread solo come "processo leggero" senza specificare che <b>non partiziona la memoria</b> è un errore grave. "Leggero" significa che creazione e context switch non richiedono la rinegoziazione delle tabelle delle pagine della MMU.</p>
                <p><b>Thread Safety & Race Condition:</b> Una <i>race condition</i> si verifica quando il risultato dipende dall'ordine non deterministico di interleaving dei thread su una risorsa condivisa.</p>
            </div>
        `,
        exercises: `
            <div style="border-left: 4px solid #8b5cf6; padding-left: 15px;">
                <p><b>Confronto Rapido:</b></p>
                <ul>
                    <li><b>Calcolo Parallelo:</b> più core/CPU sulla stessa macchina collaborano su memoria condivisa.</li>
                    <li><b>Calcolo Distribuito:</b> più macchine autonome in rete collaborano scambiando messaggi.</li>
                </ul>
            </div>
        `
    },
    {
        id: 102,
        category: 'concorrenza',
        title: "2. Creazione Thread in Java: start() vs run()",
        summary: "Estensione di Thread vs implementazione di Runnable.",
        details: `
            <p>Ogni applicazione Java avvia almeno un thread utente (<code>main</code>) oltre ai thread demone della JVM (es. Garbage Collector).</p>
            <p><b>1. Estensione di <code>java.lang.Thread</code>:</b></p>
            <p>Richiede l'override di <code>run()</code>. <b>Limite:</b> Java non ha ereditarietà multipla, quindi la classe non può estendere altre classi di business.</p>
            <p><b>2. Implementazione di <code>java.lang.Runnable</code> (Consigliato):</b></p>
            <p>Disaccoppia il compito da eseguire (<i>cosa</i>, il task) dal meccanismo di esecuzione (<i>come</i>, il thread o un thread pool).</p>
            <hr>
            <p><b>Differenza tra <code>t.start()</code> e <code>t.run()</code>:</b></p>
            <ul>
                <li><code>t.start()</code>: alloca il nuovo call-stack privato a livello di OS, registra il thread nello scheduler in stato <code>RUNNABLE</code> e ritorna subito.</li>
                <li><code>t.run()</code>: esegue il codice in modo <b>sequenziale</b> nello stack del thread chiamante. Non crea alcun nuovo thread!</li>
            </ul>
        `,
        examples: `
<pre><code>// Approccio consigliato: Runnable
public class WorkerTask implements Runnable {
    @Override
    public void run() {
        System.out.println("Esecuzione su: " + Thread.currentThread().getName());
    }

    public static void main(String[] args) {
        Thread t = new Thread(new WorkerTask());
        t.start(); // Avvia effettivamente il nuovo thread
    }
}</code></pre>
        `,
        exercises: ""
    },
    {
        id: 103,
        category: 'concorrenza',
        title: "3. Ciclo di Vita (Stati) e Interrupt Cooperativi",
        summary: "NEW, RUNNABLE, WAITING, TIMED_WAITING, BLOCKED, TERMINATED.",
        details: `
            <p>Gli stati formalizzati in <code>Thread.State</code>:</p>
            <ul>
                <li><b><code>NEW</code>:</b> istanziato (<code>new Thread()</code>), non ancora avviato con <code>start()</code>.</li>
                <li><b><code>RUNNABLE</code>:</b> comprende <code>READY</code> (in coda nello scheduler) e <code>RUNNING</code> (in esecuzione sulla CPU). <code>Thread.yield()</code> suggerisce di cedere il core.</li>
                <li><b><code>TIMED_WAITING</code>:</b> attesa temporizzata (<code>sleep(ms)</code>, <code>wait(ms)</code>, <code>join(ms)</code>).</li>
                <li><b><code>WAITING</code>:</b> attesa indefinita (<code>wait()</code> che rilascia il lock, <code>join()</code>). Esce con <code>notify()</code>/<code>notifyAll()</code> o fine thread target.</li>
                <li><b><code>BLOCKED</code>:</b> attesa forzata per acquisire il monitor di un blocco/metodo <code>synchronized</code> occupato.</li>
                <li><b><code>TERMINATED</code>:</b> fine di <code>run()</code> o eccezione non gestita. Non riavviabile.</li>
            </ul>
            <hr>
            <p><b>Regola sui Lock e Interruzione Cooperativa:</b></p>
            <ul>
                <li><code>Thread.sleep()</code> <b>NON rilascia i lock</b> acquisiti (mai usarlo dentro <code>synchronized</code>).</li>
                <li><code>stop()</code> è deprecato perché rilascia i lock bruscamente lasciando dati inconsistenti. Si usa <code>t.interrupt()</code>: solleva <code>InterruptedException</code> se il thread è in attesa (azzerando il flag), oppure imposta il flag a <code>true</code> se è in esecuzione.</li>
                <li><code>Thread.interrupted()</code> (statico) legge e <b>azzera</b> il flag; <code>t.isInterrupted()</code> (istanza) lo legge senza modificarlo.</li>
            </ul>
        `,
        examples: `
<pre><code>public class ResponsiveTask implements Runnable {
    @Override
    public void run() {
        while (!Thread.currentThread().isInterrupted()) {
            try {
                Thread.sleep(2000);
            } catch (InterruptedException e) {
                System.out.println("Interrupt ricevuto in attesa. Uscita pulita.");
                break;
            }
        }
    }
}</code></pre>
        `,
        exercises: ""
    },

    // --- 2. MODELLI DI RIFERIMENTO E MIDDLEWARE (Lezione 1) ---
    {
        id: 201,
        category: 'modelli',
        title: "1. RM-ODP e Tipi di Trasparenza",
        summary: "Standard ISO/IEC e le 3 famiglie di trasparenza nei sistemi distribuiti.",
        details: `
            <p><b>Open Distributed Processing Reference Model (RM-ODP):</b> modello ISO/IEC che si innesta sul <b>7° livello (Application)</b> di ISO/OSI per standardizzare i sistemi distribuiti, rendendoli indipendenti dall'implementazione.</p>
            <p><b>La Trasparenza</b> fa apparire un sistema distribuito come un'unica entità coerente:</p>
            <ol>
                <li><b>Trasparenza di Base:</b>
                    <ul>
                        <li><i>Accesso:</i> nasconde differenze di rappresentazione dati e invocazione tra locale e remoto.</li>
                        <li><i>Locazione:</i> accesso indipendente dalla posizione fisica (uso di naming logico anziché IP).</li>
                    </ul>
                </li>
                <li><b>Trasparenza di Funzionalità:</b>
                    <ul>
                        <li><i>Migrazione:</i> spostamento di oggetti tra nodi per bilanciare il carico.</li>
                        <li><i>Replica:</i> duplicazione coerente di oggetti su più nodi per prestazioni e disponibilità.</li>
                        <li><i>Persistenza:</i> memorizzazione trasparente su DB/disco (attivazione/deattivazione tramite handle).</li>
                        <li><i>Transazioni:</i> gestione automatica della concorrenza e coerenza.</li>
                    </ul>
                </li>
                <li><b>Trasparenza di Efficienza:</b>
                    <ul>
                        <li><i>Scalabilità:</i> assorbire carichi crescenti aggiungendo risorse senza cambiare architettura.</li>
                        <li><i>Prestazioni:</i> load balancing e riduzione latenza.</li>
                        <li><i>Malfunzionamenti:</i> fault tolerance basata su repliche e rollback transazionale.</li>
                    </ul>
                </li>
            </ol>
        `,
        examples: "",
        exercises: ""
    },
    {
        id: 202,
        category: 'modelli',
        title: "2. Middleware, Evoluzione da RPC e Soluzioni",
        summary: "I 3 strati del MW, limiti RPC, CORBA, .NET, Java EE, Implicito vs Esplicito.",
        details: `
            <p>Il <b>Middleware (MW)</b> è lo strato software tra SO e applicazione che garantisce portabilità e requisiti non funzionali. Si divide in <b>3 strati</b>:</p>
            <ul>
                <li><b>MW di Infrastruttura:</b> astrae SO/hardware e gestisce concorrenza (es. JVM).</li>
                <li><b>MW di Distribuzione:</b> automatizza marshalling, multiplexing, semantica di invocazione e gestione guasti.</li>
                <li><b>MW per i Servizi Comuni di Supporto:</b> offre persistenza, transazioni e sicurezza.</li>
            </ul>
            <hr>
            <p><b>Dall'RPC agli Oggetti Distribuiti:</b></p>
            <p>L'RPC anni '80 introdusse <i>client stub</i>, <i>server stub</i> e <i>marshalling</i> su socket, ma era procedurale, limitato ai tipi elementari (problemi con puntatori/struct) e privo di gestione delle eccezioni.</p>
            <p><b>Evoluzione:</b> <b>CORBA</b> (1991, multilinguaggio ma molto complesso), <b>Microsoft .NET</b> (CLR + .NET Remoting), <b>Java Enterprise</b> (componenti gestite da Container/Application Server).</p>
            <p><b>MW Esplicito vs Implicito:</b> Nel MW esplicito il codice richiama esplicitamente le API dei servizi; nel MW implicito i servizi sono dichiarati nei <i>deployment descriptor</i> o annotazioni e applicati automaticamente tramite un <b>Request Interceptor</b> posto tra skeleton e oggetto distribuito.</p>
        `,
        examples: "",
        exercises: ""
    },

    // --- 3. SOCKET E STREAM (Lezione 3) ---
    {
        id: 301,
        category: 'socket',
        title: "1. Architettura Client-Server con Socket TCP",
        summary: "Porte, ServerSocket, Socket e flussi di byte (Stream).",
        details: `
            <p>Un <b>Socket</b> (RFC 147) è un identificativo univoco che rappresenta un endpoint di comunicazione in rete, associato a un indirizzo IP e a un <b>numero di porta</b> (TCP o UDP).</p>
            <p>Client e Server sono agnostici rispetto al linguaggio e devono concordare solo su <b>protocollo di trasporto</b> e <b>porta</b>.</p>
            <hr>
            <p><b>Classi principali (<code>java.net</code>) e Flusso Operativo TCP:</b></p>
            <ol>
                <li><b>Server (Ascolto):</b> istanzia <code>ServerSocket(porta)</code> e chiama il metodo bloccante <code>accept()</code>.</li>
                <li><b>Client (Connessione):</b> istanzia <code>Socket(host, porta)</code> richiedendo la connessione.</li>
                <li><b>Canale Dati:</b> <code>accept()</code> si sblocca e restituisce un <code>Socket</code> dedicato a quel client.</li>
                <li><b>Scambio Dati (<code>java.io</code>):</b> si usano <code>InputStream</code> / <code>OutputStream</code> (es. <code>ObjectInputStream</code> e <code>ObjectOutputStream</code> per oggetti serializzati).</li>
                <li><b>Chiusura:</b> rilascio risorse tramite <code>socket.close()</code>.</li>
            </ol>
        `,
        examples: `
<pre><code>// Schema sintetico Server TCP
ServerSocket serverSocket = new ServerSocket(8080);
Socket clientSocket = serverSocket.accept(); // Bloccante

ObjectOutputStream out = new ObjectOutputStream(clientSocket.getOutputStream());
ObjectInputStream in = new ObjectInputStream(clientSocket.getInputStream());

out.writeObject("Connessione accettata");
clientSocket.close();
serverSocket.close();</code></pre>
        `,
        exercises: ""
    },

    // --- 4. JAVA RMI (Lezioni 4, 5, 6) ---
    {
        id: 401,
        category: 'rmi',
        title: "1. Modello RMI, Interfaccia Remota e Stub/Skeleton",
        summary: "Architettura a 3 livelli, RemoteException e metodi di RemoteObject.",
        details: `
            <p><b>Java RMI</b> permette a un oggetto su una JVM di invocare metodi di un oggetto su un'altra JVM. Non offre trasparenza totale perché i guasti di rete devono essere gestiti esplicitamente.</p>
            <p><b>Requisiti dell'Interfaccia Remota:</b></p>
            <ul>
                <li>Estende <code>java.rmi.Remote</code> (marker interface).</li>
                <li>Tutti i metodi dichiarano <code>throws java.rmi.RemoteException</code>.</li>
                <li>Parametri e valori di ritorno devono essere <code>Serializable</code> (oppure oggetti <code>Remote</code>).</li>
            </ul>
            <hr>
            <p><b>Architettura a 3 Livelli:</b></p>
            <ol>
                <li><b>Stub & Skeleton Layer:</b> lo <b>Stub</b> (proxy lato client) fa marshalling dei parametri e unmarshalling della risposta; lo <b>Skeleton</b> (lato server, oggi gestito dinamicamente via reflection) fa unmarshalling dei parametri e invoca l'oggetto reale.</li>
                <li><b>Remote Reference Layer (RRL):</b> gestisce semantica unicast e oggetti attivabili (<code>RemoteServer</code>).</li>
                <li><b>Transport Layer:</b> gestisce connessioni TCP tramite protocollo <b>JRMP</b> o <b>RMI-IIOP</b>.</li>
            </ol>
            <p><i>Nota:</i> In <code>RemoteObject</code>, <code>equals()</code> e <code>hashCode()</code> confrontano gli Stub (due stub che puntano allo stesso oggetto remoto hanno lo stesso hashCode).</p>
        `,
        examples: `
<pre><code>// 1. Interfaccia Remota
public interface Calcolatrice extends java.rmi.Remote {
    int somma(int a, int b) throws java.rmi.RemoteException;
}

// 2. Implementazione estendendo UnicastRemoteObject
public class CalcolatriceImpl extends UnicastRemoteObject implements Calcolatrice {
    public CalcolatriceImpl() throws RemoteException { super(); }
    public int somma(int a, int b) throws RemoteException { return a + b; }
}</code></pre>
        `,
        exercises: ""
    },
    {
        id: 402,
        category: 'rmi',
        title: "2. Marshalling, Passaggio Parametri e Sandbox",
        summary: "Passaggio per copia vs riferimento, replaceObject, codebase e SecurityManager.",
        details: `
            <p><b>Passaggio per Copia vs Riferimento:</b></p>
            <ul>
                <li>Oggetti locali <code>Serializable</code> vengono passati <b>per copia</b> (serializzati e ricreati sulla JVM remota). L'<b>integrità referenziale</b> vale solo entro la stessa chiamata remota (stesso stream).</li>
                <li>Oggetti esportati <code>Remote</code> vengono sostituiti dal loro <b>Stub</b> tramite <code>replaceObject()</code> di <code>ObjectOutputStream</code>, mantenendo di fatto una semantica per riferimento.</li>
                <li><code>annotateClass()</code> allega l'URL del <b>codebase</b> affinché il <code>ClassLoader</code> remoto possa scaricare dinamicamente i file <code>.class</code> mancanti.</li>
            </ul>
            <hr>
            <p><b>I 4 Livelli della Sandbox di Sicurezza Java:</b></p>
            <ol>
                <li><b>Sicurezza del linguaggio:</b> tipizzazione forte, no aritmetica dei puntatori, Garbage Collection.</li>
                <li><b>Class Loader:</b> isola i namespace impedendo di sovrascrivere classi di sistema.</li>
                <li><b>Bytecode Verifier:</b> verifica sintassi e correttezza del bytecode prima dell'esecuzione.</li>
                <li><b>Security Manager:</b> applica le policy di accesso a rete e file system (necessario in RMI per evitare <code>AccessControlException</code>).</li>
            </ol>
        `,
        examples: "",
        exercises: ""
    },
    {
        id: 403,
        category: 'rmi',
        title: "3. Naming, rmiregistry e Registry Programmatico",
        summary: "Naming.rebind/lookup vs LocateRegistry.createRegistry e exportObject.",
        details: `
            <p><b>Approccio Classico (<code>java.rmi.Naming</code>):</b></p>
            <p>Richiede di avviare <code>rmiregistry</code> (porta default <code>1099</code>) dalla directory delle classi compilate (<code>build/classes</code>). Il server registra con <code>Naming.rebind("rmi://localhost:1099/Nome", obj)</code> e il client cerca con <code>Naming.lookup(...)</code>. Per sicurezza, il registry accetta <code>bind/rebind/unbind</code> solo da processi sul suo stesso host locale.</p>
            <hr>
            <p><b>Approccio Programmatico (Senza terminale):</b></p>
            <p>Permette di avviare il registry dentro la JVM del server e di esportare classi che estendono già un'altra classe locale (senza estendere <code>UnicastRemoteObject</code>).</p>
            <ul>
                <li><code>UnicastRemoteObject.exportObject(service, 0)</code>: esporta l'oggetto su una porta TCP effimera libera (<code>0</code>) e restituisce lo Stub.</li>
                <li><code>LocateRegistry.createRegistry(1099)</code>: avvia un thread demone per il registry interno al processo server.</li>
                <li><b>Attenzione al GC:</b> <code>exportObject</code> usa una <i>weak reference</i>; salvare l'istanza del server in un campo <code>static</code> per evitarne la deallocazione!</li>
            </ul>
        `,
        examples: `
<pre><code>// Server con Registry programmatico e exportObject
public class MessengerServiceImpl implements MessengerService {
    private static MessengerServiceImpl service; // Evita GC!

    public String sendMessage(String msg) throws RemoteException {
        return "ACK: " + msg;
    }

    public static void main(String[] args) throws RemoteException {
        service = new MessengerServiceImpl();
        MessengerService stub = (MessengerService) UnicastRemoteObject.exportObject(service, 0);
        Registry registry = LocateRegistry.createRegistry(1099);
        registry.rebind("MessengerService", stub);
    }
}</code></pre>
        `,
        exercises: ""
    },

    // --- 5. JAVA EE E CONTAINER (Lezione 7) ---
    {
        id: 501,
        category: 'javaee',
        title: "1. Architettura Multitier e i 4 Container JEE",
        summary: "3-Tier, API standard (JTA, JPA, JMS) e ruoli dei Container.",
        details: `
            <p><b>Java EE</b> estende Java SE per costruire applicazioni enterprise 24/7, transazionali, sicure e scalabili secondo standard sviluppati tramite <b>JCP</b> (Java Community Process) e <b>JSR</b>.</p>
            <p><b>Architettura 3-Tier:</b> 1. <i>Client Tier</i> &rarr; 2. <i>Server EE</i> (Web Tier + Business Tier) &rarr; 3. <i>EIS / Database Tier</i>.</p>
            <hr>
            <p><b>I 4 Container Java EE:</b></p>
            <ol>
                <li><b>Applet Container:</b> nel browser, esegue applet in sandbox.</li>
                <li><b>Application Client Container (ACC):</b> esegue client Java SE (Swing/AWT) dialogando via RMI-IIOP o HTTP.</li>
                <li><b>Web Container:</b> gestisce Servlet, JSP, JSF, filtri e listener.</li>
                <li><b>EJB Container:</b> gestisce Enterprise JavaBeans, business logic, transazioni (<b>JTA</b>), persistenza (<b>JPA</b>), messaggistica asincrona (<b>JMS</b>) e sicurezza (<b>JAAS</b>).</li>
            </ol>
        `,
        examples: `
<pre><code>@Stateless
@Remote(ItemRemote.class)
@Local(ItemLocal.class)
public class ItemEJB implements ItemLocal, ItemRemote {
    @PersistenceContext(unitName = "chapter01PU")
    private EntityManager em;

    public Book findBookById(Long id) {
        return em.find(Book.class, id);
    }
}</code></pre>
        `,
        exercises: ""
    },
    {
        id: 502,
        category: 'javaee',
        title: "2. Packaging (JAR, WAR, EAR) e Metadati",
        summary: "Struttura degli archivi e precedenza XML vs Annotazioni.",
        details: `
            <p><b>Formati di Packaging:</b></p>
            <ul>
                <li><b>EJB Module (<code>.jar</code>):</b> contiene session/message-driven bean e <code>META-INF/ejb-jar.xml</code>.</li>
                <li><b>Application Client Module (<code>.jar</code>):</b> classi client e <code>META-INF/application-client.xml</code>.</li>
                <li><b>Web Application Module (<code>.war</code>):</b> Servlet, JSP, HTML/CSS, classi in <code>WEB-INF/classes</code>, librerie in <code>WEB-INF/lib</code> e descrittore <code>WEB-INF/web.xml</code>.</li>
                <li><b>Enterprise Module (<code>.ear</code>):</b> archivio unico che aggrega moduli <code>.jar</code>, moduli <code>.war</code> e librerie condivise, con descrittore <code>META-INF/application.xml</code>.</li>
            </ul>
            <hr>
            <p><b>Annotazioni vs Deployment Descriptor (XML):</b></p>
            <p>Le annotazioni riducono il boilerplate, ma i file XML permettono di modificare la configurazione senza ricompilare il codice sorgente. Se presenti entrambi, <b>l'XML ha precedenza sulle annotazioni</b>.</p>
        `,
        examples: "",
        exercises: ""
    },

    // --- 6. CDI, AOP ED EVENTI (Lezioni 8 & 10) ---
    {
        id: 601,
        category: 'cdi',
        title: "1. IoC, Dependency Injection e Scope CDI",
        summary: "Loose coupling, strong typing, ciclo di vita e contesto dei Managed Beans.",
        details: `
            <p>Con <b>CDI</b> (Java EE 6+), quasi ogni classe Java può diventare un <i>Managed Bean</i> seguendo il principio <b>"Loose coupling, strong typing"</b> e l'<i>Hollywood Principle</i> ("Don't call us, we'll call you").</p>
            <p>L'annotazione <code>@Inject</code> permette al container di iniettare dipendenze su campi, costruttori o setter. Callback del ciclo di vita: <code>@PostConstruct</code> e <code>@PreDestroy</code>.</p>
            <hr>
            <p><b>Gli Scope predefiniti:</b></p>
            <ul>
                <li><code>@ApplicationScoped</code>: un'unica istanza per tutta l'applicazione.</li>
                <li><code>@SessionScoped</code>: legata alla sessione HTTP.</li>
                <li><code>@RequestScoped</code>: creato e distrutto per ogni singola richiesta HTTP.</li>
                <li><code>@ConversationScoped</code>: gestita programmaticamente dal codice (es. wizard).</li>
                <li><code>@Dependent</code>: pseudo-scope di default; vive quanto il bean target in cui viene iniettato.</li>
            </ul>
            <p><i>Nota:</i> Il file <code>beans.xml</code> abilita CDI; con <code>bean-discovery-mode="all"</code> scansiona tutte le classi.</p>
        `,
        examples: "",
        exercises: ""
    },
    {
        id: 602,
        category: 'cdi',
        title: "2. Qualifiers, Producers e Alternative",
        summary: "Disambiguazione delle dipendenze, tipi non-CDI e mock per test.",
        details: `
            <ul>
                <li><b>Qualifiers (<code>@Qualifier</code>):</b> annotazioni user-defined (es. <code>@ThirteenDigits</code>) per disambiguare quando più classi implementano la stessa interfaccia (senza qualifier si assume <code>@Default</code>).</li>
                <li><b>Alternative (<code>@Alternative</code>):</b> implementazioni alternative (es. Mock per i test) da abilitare esplicitamente in <code>beans.xml</code>.</li>
                <li><b>Producers (<code>@Produces</code>) & Disposers (<code>@Disposes</code>):</b> iniettano tipi che non sono bean CDI nativi (es. <code>String</code>, <code>Date</code>, <code>Logger</code>, connessioni) e ne rilasciano le risorse al termine del contesto.</li>
            </ul>
        `,
        examples: `
<pre><code>// Producer per iniettare tipi non-CDI
public class NumberProducer {
    @Produces @ThirteenDigits
    private String prefix = "13-";
}

// Utilizzo nel bean
public class BookService {
    @Inject @ThirteenDigits
    private NumberGenerator generator;
}</code></pre>
        `,
        exercises: ""
    },
    {
        id: 603,
        category: 'cdi',
        title: "3. Intercettori (AOP), Catene e @Priority",
        summary: "Target-class vs Class Interceptor, @AroundInvoke, @AroundConstruct e @ExcludeClassInterceptors.",
        details: `
            <p>Gli <b>Intercettori</b> implementano l'<b>Aspect-Oriented Programming (AOP)</b> separando i <i>cross-cutting concerns</i> (logging, sicurezza, timing, transazioni) dalla logica di business.</p>
            <p><b>Tipi di intercettazione:</b></p>
            <ul>
                <li><code>@AroundInvoke</code>: intercetta un metodo di business (chiama <code>ic.proceed()</code> per proseguire la catena).</li>
                <li><code>@AroundConstruct</code>: intercetta il costruttore del bean.</li>
                <li><code>@AroundTimeout</code>: intercetta i timeout degli EJB timer.</li>
                <li><code>@PostConstruct</code> / <code>@PreDestroy</code>: callback del ciclo di vita.</li>
            </ul>
            <hr>
            <p><b>Target-Class vs Class Interceptors e Ordine:</b></p>
            <ul>
                <li><b>Target-class interceptor:</b> metodo <code>@AroundInvoke</code> definito direttamente dentro la classe del bean.</li>
                <li><b>Class interceptor:</b> classe separata annotata con <code>@Interceptor</code> e associata tramite un <b>Interceptor Binding</b> (annotazione user-defined <code>@InterceptorBinding</code>) o <code>@Interceptors</code>.</li>
                <li><b>Catena e Priorità:</b> più intercettori formano una catena ordinata tramite <code>@Priority</code> (valori più bassi = eseguiti prima). Con <code>@ExcludeClassInterceptors</code> si escludono gli intercettori globali da un bean o metodo specifico.</li>
            </ul>
        `,
        examples: `
<pre><code>@InterceptorBinding
@Target({METHOD, TYPE})
@Retention(RUNTIME)
public @interface Loggable {}

@Interceptor
@Loggable
@Priority(200)
public class LoggingInterceptor {
    @Inject private Logger logger;

    @AroundInvoke
    public Object logMethod(InvocationContext ic) throws Exception {
        logger.entering(ic.getTarget().getClass().getName(), ic.getMethod().getName());
        try {
            return ic.proceed();
        } finally {
            logger.exiting(ic.getTarget().getClass().getName(), ic.getMethod().getName());
        }
    }
}</code></pre>
        `,
        exercises: ""
    },
    {
        id: 604,
        category: 'cdi',
        title: "4. Decorator ed Eventi CDI (Observer/Observable)",
        summary: "@Decorator + @Delegate vs Intercettori; Event.fire(), @Observes e fireAsync().",
        details: `
            <p><b>Decorator (<code>@Decorator</code>):</b> a differenza degli intercettori (agnostici rispetto alla semantica), i decorator implementano il pattern Gang of Four per <b>aggiungere logica di business specifica</b> a un metodo. Implementano l'interfaccia del componente, iniettano l'originale con <code>@Inject @Delegate</code> e vanno abilitati in <code>beans.xml</code>.</p>
            <hr>
            <p><b>Eventi CDI (Observer / Observable):</b></p>
            <p>Permettono l'interazione tra bean <b>senza alcuna dipendenza a compile-time</b>:</p>
            <ul>
                <li><b>Event Producer:</b> inietta <code>javax.enterprise.event.Event&lt;T&gt;</code> e lancia l'evento con <code>fire(payload)</code> (sincrono) o <code>fireAsync(payload)</code> (asincrono, Java EE 8).</li>
                <li><b>Event Observer:</b> definisce un metodo con parametro annotato <code>@Observes</code> (eventualmente filtrato con qualificatori come <code>@Added</code> / <code>@Removed</code>).</li>
            </ul>
        `,
        examples: `
<pre><code>// Decorator
@Decorator
public class From8To13DigitsDecorator implements NumberGenerator {
    @Inject @Delegate
    private NumberGenerator generator;

    @Override
    public String generateNumber() {
        return "13-84356-" + generator.generateNumber().substring(1);
    }
}

// Eventi disaccoppiati
public class BookService {
    @Inject @Added
    private Event&lt;Book&gt; bookAddedEvent;

    public Book createBook(Book b) {
        bookAddedEvent.fire(b);
        return b;
    }
}
public class InventoryService {
    public void addBook(@Observes @Added Book book) {
        System.out.println("Aggiunto in inventario: " + book.getTitle());
    }
}</code></pre>
        `,
        exercises: ""
    },

    // --- 7. SETUP & LAB GLASSFISH (Lezione 9) ---
    {
        id: 701,
        category: 'lab',
        title: "1. NetBeans, GlassFish (OSGi) e Servlet con CDI",
        summary: "Porte server/admin, beans.xml in WEB-INF, LoggingProducer e Servlet.",
        details: `
            <p><b>GlassFish Server:</b> Reference Implementation di Java EE basata su kernel modulare <b>OSGi</b> (aggiornamento dinamico moduli senza reboot).</p>
            <ul>
                <li>Porta HTTP applicazione: <b>8080</b>.</li>
                <li>Porta Admin Console: <b>4848</b>.</li>
            </ul>
            <hr>
            <p><b>Configurazione Progetto Web CDI in NetBeans:</b></p>
            <ol>
                <li>Creare una <i>Web Application</i> selezionando GlassFish e abilitando CDI.</li>
                <li>Generare <code>WEB-INF/beans.xml</code> con <code>bean-discovery-mode="all"</code>.</li>
                <li>Poiché <code>java.util.logging.Logger</code> appartiene alla JDK (non ha <code>beans.xml</code>), creare un <code>LoggingProducer</code> con <code>@Produces</code> e <code>InjectionPoint</code> per iniettarlo nei bean e negli interceptor.</li>
                <li>Nella <code>HttpServlet</code>, iniettare il servizio con <code>@Inject private BookService b;</code> e invocarlo dentro <code>processRequest()</code>.</li>
            </ol>
        `,
        examples: `
<pre><code>// Producer per iniettare java.util.logging.Logger
public class LoggingProducer {
    @Produces
    public Logger produceLogger(InjectionPoint ip) {
        return Logger.getLogger(ip.getMember().getDeclaringClass().getName());
    }
}

// Servlet con CDI
public class NewServlet extends HttpServlet {
    @Inject private BookService b;

    protected void processRequest(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        Book book = b.createBook("Cambiare l'acqua ai fiori", 12.5f, "Romanzo");
        resp.getWriter().println("Libro creato: " + book);
    }
}</code></pre>
        `,
        exercises: ""
    },

    // --- 8. JAVA PERSISTENCE API (JPA) & ORM (Lezioni 11, 12, 13) ---
    {
        id: 801,
        category: 'jpa',
        title: "1. Entità JPA, Mapping e Persistence Unit",
        summary: "Requisiti delle entità, annotazioni di mapping, @GeneratedValue e persistence.xml.",
        details: `
            <p><b>Java Persistence API (JPA)</b> colma il divario tra oggetti Java e tabelle relazionali (ORM) tramite <code>javax.persistence</code> (RI: <b>EclipseLink</b>). Applica il principio <i>Configuration by Exception</i>.</p>
            <p><b>Requisiti obbligatori di un'Entità:</b></p>
            <ul>
                <li>Annotata con <code>@Entity</code> e dotata di chiave primaria <code>@Id</code>.</li>
                <li><b>Costruttore senza argomenti</b> (<code>public</code> o <code>protected</code>).</li>
                <li>Top-level class, <b>non <code>final</code></b> (né metodi/campi persistenti <code>final</code>); <code>Serializable</code> se passata per valore.</li>
            </ul>
            <p><b>Annotazioni di Mapping e Chiavi:</b> <code>@Table</code>, <code>@Column</code>, <code>@Transient</code> (esclude dal DB), <code>@Temporal</code>, <code>@Enumerated(EnumType.STRING)</code>, <code>@Lob</code>. Generazione ID: <code>@GeneratedValue</code> con strategie <code>AUTO</code>, <code>IDENTITY</code>, <code>SEQUENCE</code>, <code>TABLE</code>.</p>
            <p><b>Persistence Unit (<code>META-INF/persistence.xml</code>):</b> definisce provider, classi entità, strategia DDL (<code>create-tables</code>, <code>drop-and-create-tables</code>) e tipo di transazione: <code>RESOURCE_LOCAL</code> (Java SE) o <code>JTA</code> (container Java EE).</p>
        `,
        examples: `
<pre><code>@Entity
@Table(name = "t_book")
public class Book implements Serializable {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "book_title", nullable = false, length = 100)
    private String title;

    @Transient
    private Integer tempScore; // Non salvato su DB

    public Book() {}
}</code></pre>
        `,
        exercises: ""
    },
    {
        id: 802,
        category: 'jpa',
        title: "2. EntityManager, Persistence Context e Stati",
        summary: "Application vs Container Managed, CRUD, flush/refresh e attenzione a merge().",
        details: `
            <p>L'<b>EntityManager</b> gestisce il ciclo di vita delle entità dentro un <b>Persistence Context</b> (cache di primo livello transaction-scoped che sincronizza le modifiche al commit).</p>
            <ul>
                <li><b>Application Managed (Java SE):</b> creato via <code>EntityManagerFactory</code>; transazioni manuali con <code>EntityTransaction</code> (<code>tx.begin()</code>, <code>tx.commit()</code>).</li>
                <li><b>Container Managed (Java EE):</b> iniettato con <code>@PersistenceContext(unitName = "...")</code>; transazioni gestite automaticamente da JTA.</li>
            </ul>
            <hr>
            <table class="notes-table">
                <tr><th>Stato Entità</th><th>Descrizione</th><th>Operazioni</th></tr>
                <tr><td><b>New / Transient</b></td><td>Creata con <code>new</code>, non associata al contesto né al DB.</td><td><code>persist()</code></td></tr>
                <tr><td><b>Managed</b></td><td>Associata al contesto; ogni modifica viene sincronizzata al flush.</td><td><code>find()</code>, <code>getReference()</code> (lazy), <code>flush()</code>, <code>refresh()</code></td></tr>
                <tr><td><b>Removed</b></td><td>Marcata per la cancellazione al commit.</td><td><code>remove()</code></td></tr>
                <tr><td><b>Detached</b></td><td>Staccata dal contesto (dopo <code>detach()</code>, <code>clear()</code> o fine tx).</td><td><code>merge()</code></td></tr>
            </table>
            <p><b>Trappola d'Esame su <code>merge()</code>:</b> <code>merge(entity)</code> non rende managed l'istanza passata come argomento, ma restituisce una <b>nuova istanza managed</b> con lo stato copiato!</p>
        `,
        examples: `
<pre><code>// Container Managed in EJB
@Stateless
public class BookEJB {
    @PersistenceContext(unitName = "chapter06PU")
    private EntityManager em;

    public Book updateBook(Book detachedBook) {
        return em.merge(detachedBook); // Usare sempre il riferimento ritornato!
    }
}</code></pre>
        `,
        exercises: ""
    },
    {
        id: 803,
        category: 'jpa',
        title: "3. Relazioni ORM, JPQL, Callback e Entity Listeners",
        summary: "@OneToOne, @OneToMany, @ManyToOne, @ManyToMany, mappedBy, Query e Listener.",
        details: `
            <p><b>Relazioni tra Entità:</b> <code>@OneToOne</code>, <code>@OneToMany</code> (fetch default <code>LAZY</code>), <code>@ManyToOne</code> (fetch default <code>EAGER</code>), <code>@ManyToMany</code>.</p>
            <ul>
                <li><b>Owner e <code>mappedBy</code>:</b> nelle relazioni bidirezionali, l'<b>owner</b> è il lato che possiede la foreign key (<code>@JoinColumn</code>). L'altro lato usa <code>mappedBy</code> per indicare che il mapping è già gestito dall'owner.</li>
                <li><b>Cascade:</b> <code>cascade = {CascadeType.PERSIST, CascadeType.REMOVE}</code> propaga le operazioni alle entità associate.</li>
            </ul>
            <hr>
            <p><b>Le 5 Tipologie di Query JPA:</b></p>
            <ol>
                <li><b>Query Dinamiche (<code>em.createQuery</code>):</b> tradotte in SQL a ogni esecuzione.</li>
                <li><b>Named Query (<code>@NamedQuery</code>):</b> pre-compilate all'avvio (più performanti).</li>
                <li><b>Criteria API:</b> query object-oriented e <i>type-safe</i>.</li>
                <li><b>Native Query (<code>em.createNativeQuery</code>):</b> SQL nativo (non portabile).</li>
                <li><b>Stored Procedure Query:</b> invocazione di stored procedure DB.</li>
            </ol>
            <p><b>Callback e Listeners:</b> <code>@PrePersist</code>, <code>@PostPersist</code>, <code>@PreUpdate</code>, <code>@PostUpdate</code>, <code>@PreRemove</code>, <code>@PostRemove</code>, <code>@PostLoad</code>. Estraibili in classi esterne registrate con <code>@EntityListeners(...)</code>.</p>
        `,
        examples: `
<pre><code>// Relazione Bidirezionale 1:N
@Entity
public class Customer {
    @Id @GeneratedValue private Long id;
    @OneToMany(mappedBy = "customer", cascade = CascadeType.PERSIST)
    private List&lt;Order&gt; orders = new ArrayList&lt;&gt;();
}

@Entity
public class Order {
    @Id @GeneratedValue private Long id;
    @ManyToOne
    @JoinColumn(name = "customer_fk") // Owner
    private Customer customer;
}</code></pre>
        `,
        exercises: ""
    },

    // --- 9. ENTERPRISE JAVABEANS (EJB) (Lezioni 14, 15, 16) ---
    {
        id: 901,
        category: 'ejb',
        title: "1. Session Bean: Stateless, Stateful, Singleton e Viste",
        summary: "Pooling, passivazione, concorrenza Singleton, viste Local/Remote/No-interface e JNDI.",
        details: `
            <p>Gli <b>EJB</b> risiedono nel <i>Business Logic Layer</i> e sono gestiti dal container tramite proxy (pooling, transazioni, sicurezza, concorrenza). La classe deve essere <code>public</code>, non <code>final</code>/<code>abstract</code>, con costruttore pubblico vuoto.</p>
            <ul>
                <li><b><code>@Stateless</code>:</b> nessun stato conversazionale; il container usa un <b>pool</b> di istanze riutilizzabili (massima efficienza).</li>
                <li><b><code>@Stateful</code>:</b> stato conversazionale 1:1 col client (es. carrello). Se troppi, vengono <b>passivati</b> su disco (<code>@PrePassivate</code> / <code>@PostActivate</code>, richiede oggetti <code>Serializable</code>). Termina con <code>@Remove</code>.</li>
                <li><b><code>@Singleton</code>:</b> istanza unica condivisa (avviabile subito con <code>@Startup</code>). Concorrenza gestita dal container con <code>@Lock(LockType.WRITE)</code> / <code>@Lock(LockType.READ)</code> oppure dal bean (<code>ConcurrencyManagementType.BEAN</code>).</li>
            </ul>
            <hr>
            <p><b>Viste e Invocazione:</b></p>
            <ul>
                <li><b><code>@Local</code> / No-Interface (default):</b> stessa JVM, nessuna serializzazione.</li>
                <li><b><code>@Remote</code>:</b> client su JVM remota (RMI-IIOP), richiede serializzazione.</li>
                <li><b>Invocazione:</b> via <code>@EJB</code> / <code>@Inject</code> nel container, oppure lookup JNDI standalone: <code>java:global/&lt;app&gt;/&lt;module&gt;/&lt;bean&gt;!&lt;interface&gt;</code>.</li>
            </ul>
        `,
        examples: `
<pre><code>@Singleton
@Startup
@ConcurrencyManagement(ConcurrencyManagementType.CONTAINER)
public class CounterBean {
    private int count = 0;

    @Lock(LockType.WRITE)
    public void increment() { count++; }

    @Lock(LockType.READ)
    public int getCount() { return count; }
}</code></pre>
        `,
        exercises: ""
    },
    {
        id: 902,
        category: 'ejb',
        title: "2. Sicurezza EJB e Transazioni JTA (CMT vs BMT)",
        summary: "@RolesAllowed, SessionContext, proprietà ACID, @TransactionAttribute e rollback.",
        details: `
            <p><b>Modello di Autorizzazione:</b></p>
            <ul>
                <li><b>Dichiarativa (Preferita):</b> <code>@DeclareRoles</code>, <code>@RolesAllowed({"admin", "user"})</code>, <code>@PermitAll</code>, <code>@DenyAll</code>.</li>
                <li><b>Programmatica:</b> tramite <code>@Resource SessionContext ctx</code> usando <code>ctx.isCallerInRole("admin")</code> e <code>ctx.getCallerPrincipal().getName()</code>.</li>
            </ul>
            <hr>
            <p><b>Transazioni JTA (Proprietà ACID):</b></p>
            <p><b>1. Container-Managed Transactions (CMT - Default):</b> configurate con <code>@TransactionAttribute</code>:</p>
            <ul>
                <li><code>REQUIRED</code> (default): usa la transazione esistente o ne crea una nuova.</li>
                <li><code>REQUIRES_NEW</code>: sospende l'attuale e crea sempre una nuova transazione indipendente.</li>
                <li><code>MANDATORY</code> (richiede tx attiva), <code>SUPPORTS</code>, <code>NOT_SUPPORTED</code>, <code>NEVER</code>.</li>
            </ul>
            <p><b>Regola Rollback CMT:</b> il container fa rollback automatico per <code>RuntimeException</code> (eccezioni di sistema), mentre <b>non</b> lo fa per le checked exception salvo <code>@ApplicationException(rollback = true)</code> o chiamata esplicita a <code>ctx.setRollbackOnly()</code>.</p>
            <p><b>2. Bean-Managed Transactions (BMT):</b> <code>@TransactionManagement(TransactionManagementType.BEAN)</code> usando <code>@Resource UserTransaction tx</code> (<code>tx.begin()</code>, <code>tx.commit()</code>, <code>tx.rollback()</code>).</p>
        `,
        examples: `
<pre><code>@Stateless
@RolesAllowed({"user", "admin"})
public class OrderService {
    @Resource private SessionContext ctx;

    @RolesAllowed("admin")
    @TransactionAttribute(TransactionAttributeType.REQUIRES_NEW)
    public void deleteOrder(Long id) {
        // Solo admin, in una nuova transazione indipendente
    }
}</code></pre>
        `,
        exercises: ""
    },

    // --- 10. JMS & MESSAGE-DRIVEN BEANS (Lezioni 17 & 18) ---
    {
        id: 1001,
        category: 'jms',
        title: "1. MOM, Point-to-Point (Queue), Pub/Sub (Topic) e JMS 2.0",
        summary: "Disaccoppiamento temporale/spaziale, broker OpenMQ, Administered Objects e JMSContext.",
        details: `
            <p>Il <b>Message-Oriented Middleware (MOM)</b> interpone un <b>broker</b> (es. OpenMQ in GlassFish) tra mittente e destinatario, garantendo <b>disaccoppiamento temporale</b> e <b>spaziale</b>.</p>
            <ul>
                <li><b>Point-to-Point (Queue):</b> ogni messaggio viene consumato da <b>un solo receiver</b> (anche se più consumer ascoltano in load balancing).</li>
                <li><b>Publish-Subscribe (Topic):</b> ogni messaggio viene consegnato a <b>tutti i subscriber</b> attivi. Con una <b>Durable Subscription</b>, il broker conserva i messaggi per il subscriber anche mentre è offline.</li>
            </ul>
            <hr>
            <p><b>Oggetti Administered e Tipi di Messaggi:</b></p>
            <p><code>ConnectionFactory</code> e <code>Destination</code> (Queue/Topic) sono configurati sul server e recuperati via JNDI o <code>@Resource(lookup = "...")</code>. Un messaggio ha <b>Header</b>, <b>Properties</b> (usate dai selettori) e <b>Body</b> (<code>TextMessage</code>, <code>ObjectMessage</code>, <code>BytesMessage</code>, <code>MapMessage</code>, <code>StreamMessage</code>).</p>
            <p><b>JMS 2.0:</b> unifica <code>Connection</code> e <code>Session</code> in <code>JMSContext</code> (auto-closeable), semplificando invio e ricezione.</p>
        `,
        examples: `
<pre><code>@Stateless
public class ProducerEJB {
    @Resource(lookup = "jms/javae7")
    private ConnectionFactory cf;

    @Resource(lookup = "jms/javae7Queue")
    private Queue queue;

    public void sendMessage(String text) {
        try (JMSContext context = cf.createContext()) {
            context.createProducer().send(queue, text);
        }
    }
}</code></pre>
        `,
        exercises: ""
    },
    {
        id: 1002,
        category: 'jms',
        title: "2. Affidabilità JMS e Message-Driven Beans (MDB)",
        summary: "Selector, TTL, DeliveryMode, Acknowledge, @MessageDriven e Dead Letter Queue.",
        details: `
            <p><b>Meccanismi di Qualità del Servizio (QoS):</b></p>
            <ul>
                <li><b>Message Selector:</b> filtro SQL-like applicato dal broker sulle proprietà del messaggio (es. <code>color = 'red' AND price &gt; 100</code>).</li>
                <li><b>Time-to-Live (TTL):</b> scadenza oltre la quale il messaggio obsoleto viene scartato o spostato in DLQ.</li>
                <li><b>Delivery Mode:</b> <code>PERSISTENT</code> (salvato su data store, sopravvive ai crash) vs <code>NON_PERSISTENT</code>.</li>
                <li><b>Acknowledge Mode:</b> <code>AUTO_ACKNOWLEDGE</code>, <code>CLIENT_ACKNOWLEDGE</code>, <code>DUPS_OK_ACKNOWLEDGE</code>, oppure transazionale.</li>
                <li><b>Priorità:</b> da <code>0</code> a <code>9</code> (default <code>4</code>).</li>
            </ul>
            <hr>
            <p><b>Message-Driven Beans (MDB):</b></p>
            <p>Sono bean EJB <b>stateless</b> (richiedono Full Java EE, non EJB Lite) che fungono da <b>consumer asincroni</b> gestiti dal container. Implementano <code>MessageListener</code> (<code>onMessage</code>) e sono configurati con <code>@MessageDriven</code> e <code>@ActivationConfigProperty</code>.</p>
            <p><b>Transazioni e Redelivery:</b> di default <code>onMessage</code> è transazionale; se lancia una <code>RuntimeException</code> o chiama <code>mdc.setRollbackOnly()</code>, il messaggio viene riconsegnato (redelivery) fino al limite configurato, finendo poi nella <b>Dead Letter Queue (DLQ)</b>.</p>
        `,
        examples: `
<pre><code>@MessageDriven(activationConfig = {
    @ActivationConfigProperty(propertyName = "destinationLookup", propertyValue = "jms/javae7Queue"),
    @ActivationConfigProperty(propertyName = "destinationType", propertyValue = "javax.jms.Queue"),
    @ActivationConfigProperty(propertyName = "messageSelector", propertyValue = "color = 'red'")
})
public class BillingMDB implements MessageListener {
    @Resource private MessageDrivenContext mdc;

    @Override
    public void onMessage(Message message) {
        try {
            String txt = ((TextMessage) message).getText();
            // Elaborazione business...
        } catch (JMSException e) {
            mdc.setRollbackOnly(); // Forza rollback e redelivery
        }
    }
}</code></pre>
        `,
        exercises: ""
    }
];

document.addEventListener('DOMContentLoaded', () => {
    initPage(pdCategories, pdNotes, "Programmazione Distribuita - Appunti & Codice");
});