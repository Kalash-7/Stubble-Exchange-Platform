import joblib
import pickle
import sys

def load_scaler(filename):
    try:
        return pickle.load(open(filename, 'rb'))
    except Exception as e1:
        try:
            return joblib.load(filename)
        except Exception as e2:
            print(f"Failed to load {filename} with both pickle and joblib. Pickle error: {e1}, Joblib error: {e2}")
            return None

print("Loading scalers...")
scaler_X = load_scaler('scaler_X.pkl')
scaler_y = load_scaler('scaler_y.pkl')

if scaler_X:
    print(f"Scaler X Type: {type(scaler_X)}")
    if hasattr(scaler_X, 'feature_names_in_'):
        print(f"Scaler X Features: {scaler_X.feature_names_in_}")
    else:
        print("Scaler X has no feature_names_in_")
        
if scaler_y:
    print(f"Scaler Y Type: {type(scaler_y)}")

try:
    import tensorflow as tf
    print("Loading model...")
    model = tf.keras.models.load_model('stubble_predictor.keras')
    print("Model summary:")
    model.summary()
    print("Model config:")
    print(model.get_config())
except Exception as e:
    print(f"Failed to load Keras model: {e}")
