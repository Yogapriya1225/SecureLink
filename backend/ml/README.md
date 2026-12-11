# Optional ML phishing classifier (TensorFlow.js)

The backend works without it (rule-based detection only, with a warning at startup).

## Train it
1. Open https://archive.ics.uci.edu/dataset/967/phiusiil+phishing+url+dataset and click **Download**.
2. Unzip it and put the `.csv` file in `ml/data/` (keep only one CSV there).
3. `npm run train:ml`  (pure JavaScript, so it may take several minutes)
4. `npm run evaluate:ml`
5. Restart the server. The log should say `ML model loaded`.

`ml/data/` and `ml/models/` are in `.gitignore`. Never commit them; regenerate with the steps above.

## Dataset
About 235,000 rows. Columns include `FILENAME`, `URL`, `URLLength`, `Domain`, `TLD`, many more
URL and web page features, and `label` (**1 = legitimate, 0 = phishing**). The training script
prints the real column list from your file; check it there. Only `URL` and `label` are used.
Web page (HTML) features are ignored because the scanner never visits a URL.

## Pipeline
- **Cleaning:** rows with a bad URL or label are dropped; hosts are de-duplicated;
  hosts with conflicting labels are removed.
- **Features:** 16 numbers from the host name only (`services/mlFeatures.js`), the same code for
  training and prediction.
- **Split:** 70/15/15 by a hash of the registrable domain, so one domain is never in two splits.
- **Scaling:** mean and standard deviation from the training set only.
- **Metrics:** accuracy, precision, recall, F1, confusion matrix (phishing = positive).

## Thresholds
- **Model threshold:** chosen on the validation set: best F1 among thresholds with precision >= 0.90
  (otherwise best F1). Saved in `ml/models/meta.json`. The test set is not used to choose it.
- **Final level:** score 0-100. `>= 30` Suspicious, `>= 70` Malicious
  (`THREAT_SUSPICIOUS_SCORE`, `THREAT_MALICIOUS_SCORE` in `.env`). The model adds at most 35 points,
  so it cannot mark a URL Malicious by itself. A Safe Browsing match scores 100.
- The 30/70 values and the rule weights are hand-set starting points, **not** derived from
  validation data. To tune them, run labelled URLs through the detector and compare false
  positives with missed phishing at several values.

## Limits (mention these in your project report)
Legitimate URLs in this dataset are mostly plain home pages and differ in style from phishing URLs,
so test scores can look much better than real-world performance. A low probability is not proof of safety.
