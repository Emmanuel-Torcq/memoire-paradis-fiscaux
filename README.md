# Mémoire de 5ème année - Paradis fiscaux - HEI

Voici les graphiques de cours de bourse des sociétés du secteur bancaire et assurance, ainsi que les données financières associées afin de déterminer l'impact des Panamas Papers sur les cours de bourse.

Les cours de bourse sont récupérés depuis l'API de Yahoo Finance, et les données financières sont stockées dans des fichiers JSON pour chaque société.

Les sociétés sont listées dans le fichier `data/societe.csv`, et les données de cours de bourse sont stockées dans le dossier `cours-de-bourse-data`.

Les données sont affichées dans une page dédiée, avec un graphique interactif pour chaque société.

Les données sont extraites et triées par ordre alphabétique sur le nom de la société pour une meilleure lisibilité de la date du 03 avril 2015 à la date du 08 avril 2016.

## Installation et utilisation

1. Clonez le dépôt :
   ```bash
   git clone https://github.com/Emmanuel-Torcq/memoire-paradis-fiscaux
    cd memoire-paradis-fiscaux
    ```
2. Installer le logiciel NodeJS et NPM
    - Pour Windows, téléchargez le [package d'installation](https://nodejs.org/en/download/) et suivez les instructions.
    - Pour Linux, utilisez votre gestionnaire de paquets (par exemple, `apt` pour Debian/Ubuntu) :
      ```bash
      sudo apt install nodejs npm
      ```
    - Pour macOS, vous pouvez utiliser Homebrew :
      ```bash
      brew install node
      ```

3. Installez `pnpm`  :
   ```bash
   npm install -g pnpm
   ```  

4. Installez les dépendances :
   ```bash
   pnpm install
    ```

5. Démarrez le serveur de développement :
    ```bash     
    pnpm dev
    ``` 
    
        