// Macro categorie di Programmazione Distribuita (Lezioni 0 -> 9)
const pdCategories = [
    { id: 'concorrenza', title: '1. Concorrenza e Thread', desc: 'Multicore, Processi vs Thread, Stati e Interrupt', icon: '🧵', customColor: null },
    { id: 'modelli', title: '2. Modelli e Trasparenza', desc: 'RM-ODP, Trasparenze, Middleware, CORBA/.NET/JEE', icon: '🌐', customColor: null },
    { id: 'socket', title: '3. Socket e Stream', desc: 'TCP/UDP, ServerSocket, Socket e Flussi I/O', icon: '🔌', customColor: null },
    { id: 'rmi', title: '4. Java RMI', desc: 'Stub/Skeleton, RRL, Marshalling e Registry', icon: '📡', customColor: null },
    { id: 'javaee', title: '5. Java EE e Container', desc: 'Architettura 3-Tier, Container e Packaging WAR/EAR', icon: '🏢', customColor: null },
    { id: 'cdi', title: '6. Dependency Injection', desc: 'CDI, Scope, Qualifiers, Producers, Interceptors', icon: '💉', customColor: null },
    { id: 'lab', title: '7. Setup & Lab (GlassFish)', desc: 'NetBeans, Servlet CDI, Logger Producer e OSGi', icon: '🛠️', customColor: null }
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

    // --- 6. CDI: CONTEXT AND DEPENDENCY INJECTION (Lezione 8) ---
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
                <li><code>@RequestScoped</code>: legata alla singola richiesta HTTP.</li>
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
        title: "2. Qualifiers, Producers, Interceptors e Eventi",
        summary: "Disambiguazione, tipi non-CDI, AOP e pattern Observer.",
        details: `
            <ul>
                <li><b>Qualifiers (<code>@Qualifier</code>):</b> annotazioni custom per disambiguare quando più classi implementano la stessa interfaccia (senza qualifier si assume <code>@Default</code>).</li>
                <li><b>Alternative (<code>@Alternative</code>):</b> implementazioni alternative (es. Mock per test) attivabili in <code>beans.xml</code>.</li>
                <li><b>Producers (<code>@Produces</code>) & Disposers (<code>@Disposes</code>):</b> iniettano tipi non-CDI (es. <code>String</code>, <code>Date</code>, <code>Logger</code>) e ne rilasciano le risorse.</li>
                <li><b>Interceptors (<code>@Interceptor</code>, <code>@AroundInvoke</code>):</b> separano i <i>cross-cutting concerns</i> (logging, sicurezza, metriche) dalla business logic. Ordinabili con <code>@Priority</code>.</li>
                <li><b>Decorators (<code>@Decorator</code> + <code>@Delegate</code>):</b> estendono la logica di business di un metodo.</li>
                <li><b>Eventi (Observer/Observable):</b> disaccoppiamento totale tramite <code>Event&lt;T&gt;.fire()</code> e metodi osservatori annotati con <code>@Observes</code>.</li>
            </ul>
        `,
        examples: `
<pre><code>// Producer + Injection con Qualifier
public class NumberProducer {
    @Produces @ThirteenDigits
    private String prefix = "13-";
}

// Eventi disaccoppiati
public class BookService {
    @Inject private Event&lt;Book&gt; bookAddedEvent;
    public void create(Book b) { bookAddedEvent.fire(b); }
}
public class InventoryService {
    public void onBookAdded(@Observes Book b) { /* aggiorna inventario */ }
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
    }
];

document.addEventListener('DOMContentLoaded', () => {
    initPage(pdCategories, pdNotes, "Programmazione Distribuita - Appunti & Codice");
});