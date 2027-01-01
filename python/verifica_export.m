% Ruleaza codul MATLAB generat din pseudocod (python/generat/matlab/*.m) pe cazurile din
% python/generat/matlab/cazuri.json si compara cu iesirile interpretorului TypeScript pe aceleasi intrari.
% Pentru fiecare caz functia se cheama de doua ori, cu vectorii dati intai ca o coloana, apoi ca o linie: rezultatele
% trebuie sa fie aceleasi. Pentru fiecare fisier se ruleaza si exemplul din antetul lui, copiat ca text.
%
% Pragul este cel din verifica_export.py: 1e-9. O oprire cu `stop` trebuie sa apara unde o asteapta interpretorul, cu
% mesajul din pseudocod. Unde interpretorul se opreste la o impartire la 0, la o depasire sau la un radical dintr-un
% numar negativ, si functia trebuie sa se incheie cu o eroare; MATLAB da mai intai Inf sau NaN, deci poate fi alta.
%
% Norma: codul foloseste norm din MATLAB, care la numere foarte mici sau foarte mari nu depaseste si poate da alta ultima
% cifra, pe cand interpretorul calculeaza radicalul sumei patratelor. Un caz care difera se ruleaza inca o data cu norma
% calculata asa; daca atunci rezultatele sunt cele asteptate, diferenta vine numai din norm si cazul se scrie cu ALTFEL,
% separat de probleme.
%
% Fisierele generate si lista de cazuri le scrie testul tests/matlab.test.ts; rulare de mana, dupa `npm test`:
%     matlab -batch "run('python/verifica_export.m')"
% O pornire a lui MATLAB dureaza cat toate cazurile la un loc, deci toate se ruleaza intr-un singur proces.

folder = fullfile(fileparts(mfilename('fullpath')), 'generat', 'matlab');
addpath(folder);
cazuri = jsondecode(fileread(fullfile(folder, 'cazuri.json')));

functii = unique({cazuri.functie}, 'stable');
greseli = 0;
dinNorma = 0;
fprintf('%-26s %7s %7s %10s\n', 'functia', 'cazuri', 'opriri', 'diferenta');
for f = functii
    ale = cazuri(strcmp({cazuri.functie}, f{1}));
    mare = 0;
    probleme = {};
    for c = 1:numel(ale)
        [d, p] = verifica(ale(c));
        if ~isempty(p)
            [cuEa, ramase] = cuNormaDirecta(ale(c), folder);
            if isempty(ramase)
                fprintf('    ALTFEL %s: norm din MATLAB da altceva (%s)\n', ale(c).descriere, strjoin(p, '; '));
                dinNorma = dinNorma + 1;
                [d, p] = deal(cuEa, {});
            end
        end
        mare = max(mare, d);
        probleme = [probleme, strcat(ale(c).descriere, {': '}, p)]; %#ok<AGROW>
    end
    fprintf('%-26s %7d %7d %10.2e\n', f{1}, numel(ale), sum([ale.stop] | [ale.calcul]), mare);
    for p = probleme, fprintf('    RAU %s\n', p{1}); end
    greseli = greseli + numel(probleme);
end
fprintf('%d functii, %d cazuri, %d probleme, %d altfel din norm; MATLAB %s\n', numel(functii), numel(cazuri), greseli, dinNorma, version);
if greseli > 0
    error('verifica_export:probleme', '%d probleme', greseli);
end

% Cea mai mare diferenta fata de iesirile asteptate si lista de probleme ale unui caz.
function [d, probleme] = verifica(caz)
    d = 0;
    probleme = {};
    % un program fara intrari are lista goala
    intrari = {};
    vectori = [];
    if ~isempty(caz.intrari)
        intrari = {caz.intrari.v};
        vectori = strcmp({caz.intrari.tip}, 'vector');
    end
    [iesiri, oprit, mesaj] = cheama(caz, intrari);
    if ~isempty(oprit)
        probleme = {oprit};
        return
    end
    if caz.calcul, return; end
    if caz.stop
        % interpretorul pune in fata mesajului numele algoritmului apelat care s-a oprit
        if ~endsWith(caz.mesaj, mesaj), probleme = {['alt mesaj la oprire: ' mesaj]}; end
        return
    end
    [d, probleme] = compara(caz, iesiri, '');

    if any(vectori)
        intrari(vectori) = cellfun(@transpose, intrari(vectori), 'UniformOutput', false);
        [linii, oprit] = cheama(caz, intrari);
        if ~isempty(oprit)
            probleme{end+1} = ['cu vectorii dati ca linii: ' oprit];
        elseif ~isequaln(linii, iesiri)
            probleme{end+1} = 'cu vectorii dati ca linii da alt rezultat';
        end
    end
    if caz.exemplu
        [obtinute, oprit] = ruleazaExemplul(caz);
        if isempty(oprit)
            [~, p] = compara(caz, obtinute, 'exemplul din antet, ');
            probleme = [probleme, p];
        else
            probleme{end+1} = ['exemplul din antet: ' oprit];
        end
    end
end

% Acelasi caz, cu norma ca radical al sumei patratelor, ca in interpretor: se ruleaza o copie a fisierului in care numele
% norm este inlocuit cu cel al unei functii scrise aici. Un norm.m pus pe cale nu l-ar inlocui pe cel din MATLAB.
function [d, probleme] = cuNormaDirecta(caz, folder)
    cod = regexprep(fileread(fullfile(folder, [caz.functie '.m'])), '(?<![\w.])norm\(', 'norma_directa(');
    copii = fullfile(folder, 'norma_directa');
    if ~isfolder(copii), mkdir(copii); end
    scrie(fullfile(copii, [caz.functie '.m']), cod);
    % numai norma unui vector si norma Frobenius se refac: norma spectrala a unei matrice sau una de alt ordin, scrisa din
    % greseala, trebuie sa ramana gresita
    scrie(fullfile(copii, 'norma_directa.m'), sprintf(['function r = norma_directa(x, varargin)\n' ...
        '    if (nargin == 1 && min(size(x)) <= 1) || isequal(varargin, {''fro''})\n' ...
        '        r = sqrt(sum(abs(x(:)).^2));\n    else\n        r = norm(x, varargin{:});\n    end\nend\n']));
    addpath(copii);
    clear(caz.functie);
    laLoc = onCleanup(@() inapoi(copii, caz.functie));
    [d, probleme] = verifica(caz);
end

function inapoi(copii, functie)
    rmpath(copii);
    clear(functie);
end

function scrie(fisier, text)
    f = fopen(fisier, 'w', 'n', 'UTF-8');
    fwrite(f, text, 'char');
    fclose(f);
end

% Iesirile functiei. `problema` spune ca nu s-a incheiat cum trebuia; o oprire asteptata isi da doar mesajul.
function [iesiri, problema, mesaj] = cheama(caz, intrari)
    iesiri = cell(1, numel(caz.iesiri));
    problema = '';
    mesaj = '';
    try
        [iesiri{:}] = feval(caz.functie, intrari{:});
        if caz.stop, problema = 'trebuia sa se opreasca cu stop'; end
        if caz.calcul, problema = 'trebuia sa se opreasca la un calcul'; end
    catch e
        mesaj = e.message;
        if ~(caz.stop && endsWith(e.identifier, ':stop')) && ~(caz.calcul && endsWith(e.identifier, {':nefinit', ':complexResult', ':stop'}))
            problema = [e.identifier ' ' strrep(e.message, newline, ' ')];
        end
    end
end

function [d, probleme] = compara(caz, iesiri, unde)
    d = 0;
    probleme = {};
    for k = 1:numel(caz.iesiri)
        a = iesiri{k};
        b = caz.asteptate(k).v;
        nume = [unde caz.iesiri{k}];
        if ~isequal(size(a), size(b)) && ~(isempty(a) && isempty(b))
            probleme{end+1} = sprintf('%s: forma %s in loc de %s', nume, mat2str(size(a)), mat2str(size(b))); %#ok<AGROW>
        elseif ~isempty(a) && ~caz.neunice(k)
            % o iesire care nu este unica poate avea alte valori, la fel de corecte: doar forma ei se compara
            dk = max(abs(double(a(:)) - b(:)));
            if ~(dk <= 1e-9), probleme{end+1} = sprintf('%s: eroare %.2e', nume, dk); end %#ok<AGROW>
            d = max(d, dk);
        end
    end
end

% Liniile exemplului, luate din antetul fisierului ca de cineva care le copiaza, rulate una dupa alta.
function [obtinute, problema] = ruleazaExemplul(caz)
    text = fileread(which(caz.functie));
    linii = regexp(strrep(text, sprintf('\r'), ''), '^%     (.*)$', 'tokens', 'lineanchors', 'dotexceptnewline');
    linii = strjoin(cellfun(@(l) l{1}, linii, 'UniformOutput', false), newline);
    [obtinute, problema] = inSpatiulLui(linii, caz.rezultate);
end

% Numele cu "__" nu se amesteca cu cele ale exemplului.
function [obtinute, problema] = inSpatiulLui(linii__, nume__)
    obtinute = {};
    problema = '';
    try
        tiparit__ = evalc(linii__);
        for k__ = 1:numel(nume__)
            obtinute{k__} = eval(nume__{k__}); %#ok<AGROW>
            if ~contains(tiparit__, [nume__{k__} ' =']), problema = ['nu tipareste ' nume__{k__}]; end
        end
    catch e__
        problema = strrep(e__.message, newline, ' ');
    end
end
