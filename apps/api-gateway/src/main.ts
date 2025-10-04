import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import proxy from 'express-http-proxy';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';


const app = express();

// middlewares
app.use(cors({
  origin: [process.env.FRONTEND_URL || "http://localhost:3000"],
  credentials: true,
  allowedHeaders: ['Authorization', "Content-Type"]
}));

app.use(morgan('dev'));

app.use(express.json({
  limit: "100mb"
}));

app.use(express.urlencoded({
  limit: "100mb",
  extended: true
}))

app.use(cookieParser());
// just for api testing
app.set("trust proxy", 1);

// rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: (req: any) => {
    if (req.user) return 1000;
    return 100;
  },
  message: "Too many requests from this IP, please try again later",
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: any) => req.ip,
});

app.use(limiter);

app.get('/gateway-health', (req, res) => {
  res.send({ message: 'Welcome to api-gateway!' });
});


app.use("/", proxy(
  process.env.AUTH_URL || "http://localhost:6001"
));


const port = process.env.PORT || 8080;
const server = app.listen(port, () => {
  console.log(`Listening at http://localhost:${port}/api`);
});
server.on('error', console.error);
