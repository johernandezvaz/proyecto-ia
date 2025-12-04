import * as tf from '@tensorflow/tfjs';

export const createAndTrainAudioModel = async (): Promise<tf.LayersModel> => {
  const model = tf.sequential({
    layers: [
      tf.layers.dense({
        inputShape: [4],
        units: 8,
        activation: 'relu'
      }),
      tf.layers.dense({
        units: 1,
        activation: 'sigmoid'
      })
    ]
  });

  model.compile({
    optimizer: 'adam',
    loss: 'binaryCrossentropy',
    metrics: ['accuracy']
  });

  const trainingData = [
    [0.15, 0.4, 0.8, 0.7],
    [0.2, 0.5, 0.7, 0.6],
    [0.95, 0.95, 0.1, 0.2],
    [0.5, 0.75, 0.3, 0.3],
    [0.6, 0.8, 0.2, 0.25],
    [0.7, 0.85, 0.25, 0.2],
    [0.25, 0.45, 0.9, 0.8],
    [0.3, 0.55, 0.6, 0.5],
    [0.65, 0.78, 0.28, 0.27],
    [0.55, 0.72, 0.35, 0.33],
    [0.18, 0.42, 0.85, 0.75],
    [0.75, 0.88, 0.15, 0.18]
  ];

  const labels = [0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 0, 1];

  const xs = tf.tensor2d(trainingData);
  const ys = tf.tensor2d(labels, [labels.length, 1]);

  await model.fit(xs, ys, {
    epochs: 50,
    verbose: 0
  });

  xs.dispose();
  ys.dispose();

  return model;
};
