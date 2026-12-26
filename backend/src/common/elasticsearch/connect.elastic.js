import { Client } from "@elastic/elasticsearch";
import { ELASTICSEARCH_NODE } from "../constants/app.constants.js";

const isTest = process.env.NODE_ENV === "test";

const elasticClient = ELASTICSEARCH_NODE
  ? new Client({
  node: ELASTICSEARCH_NODE,
  maxRetries: isTest ? 0 : 1,
  requestTimeout: isTest ? 1000 : 3000,
}): null;

if (elasticClient && !isTest) {
  try {
    const info = await elasticClient.info(
      {},
      { maxRetries: 0, requestTimeout: 1500 }
    );
    console.log(`✅ Kết nối Elasticsearch thành công: ${info.version.number}`);
  } catch (error) {
    console.error("❌ Kết nối Elasticsearch thất bại:", error.message);
  }
}

export default elasticClient;