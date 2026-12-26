# Technical Decisions — HarvestPredict

- Replaced OLS P50 with `objective="reg:quantileerror", quantile_alpha=0.5`.
- Added stdlib `sqlite3` persistence so scenarios survive restarts without external DB setup.
