-- Empty, dedicated application database. Local preview never touches a remote database.
CREATE TABLE sessions (
  digest TEXT PRIMARY KEY,
  owner TEXT NOT NULL,
  email TEXT NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX sessions_owner ON sessions(owner);
CREATE INDEX sessions_expiry ON sessions(expires);
CREATE TABLE logins (
  digest TEXT PRIMARY KEY,
  expires INTEGER NOT NULL
);
CREATE INDEX login_expiry ON logins(expires);
CREATE TABLE comparisons (
  id TEXT PRIMARY KEY,
  owner TEXT NOT NULL,
  saved INTEGER NOT NULL,
  body TEXT NOT NULL CHECK (length(CAST(body AS BLOB)) <= 65536)
);
CREATE INDEX comparisons_owner_saved ON comparisons(owner,saved DESC);
